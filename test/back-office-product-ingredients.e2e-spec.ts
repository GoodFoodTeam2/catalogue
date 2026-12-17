import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { DataSource, Like } from 'typeorm';
import { UserRole } from '../src/auth/user-role.enum';
import { SEED_RESTAURANTS } from '../src/database/seeds/data/restaurants';
import { IngredientResponseDto } from '../src/ingredients/dto/ingredient-response.dto';
import { RestaurantIngredientResponseDto } from '../src/ingredients/dto/restaurant-ingredient-response.dto';
import { Product } from '../src/products/entities/product.entity';
import { SupplierResponseDto } from '../src/suppliers/dto/supplier-response.dto';
import { Supplier } from '../src/suppliers/entities/supplier.entity';
import { bearer, signTestToken, useTestAuthKeys } from './utils/auth-tokens';
import { createTestApp } from './utils/create-test-app';

const seedRestaurant = (slug: string) =>
  SEED_RESTAURANTS.find((restaurant) => restaurant.slug === slug)!;
const greenKitchen = seedRestaurant('green-kitchen-kirchberg');
const sakura = seedRestaurant('sakura-liege');

const TEST_PREFIX = 'E2E plat-ingrédient';
const ownerToken = bearer(
  signTestToken({ sub: greenKitchen.ownerUserId, role: UserRole.FRANCHISEE }),
);
const otherOwnerToken = bearer(
  signTestToken({ sub: sakura.ownerUserId, role: UserRole.FRANCHISEE }),
);

describe('Ingrédients des plats (e2e)', () => {
  let app: INestApplication<App>;
  let product: Product;
  let sakuraProduct: Product;
  let supplier: SupplierResponseDto;
  let tomato: IngredientResponseDto;
  let basil: IngredientResponseDto;
  let sakuraRice: IngredientResponseDto;
  const backOffice = `/v1/back-office/restaurants/${greenKitchen.id}`;
  const sakuraBackOffice = `/v1/back-office/restaurants/${sakura.id}`;

  const server = () => app.getHttpServer();
  const productIngredientsUrl = (productId: string) =>
    `${backOffice}/products/${productId}/ingredients`;

  async function createSupplier(
    restaurantBackOffice: string,
    token: string,
  ): Promise<SupplierResponseDto> {
    const response = await request(server())
      .post(`${restaurantBackOffice}/suppliers`)
      .set('Authorization', token)
      .send({ name: `${TEST_PREFIX} fournisseur` })
      .expect(201);
    return response.body as SupplierResponseDto;
  }

  async function createIngredient(
    restaurantBackOffice: string,
    token: string,
    supplierId: string,
    name: string,
    stockQuantity: number,
  ): Promise<IngredientResponseDto> {
    const response = await request(server())
      .post(`${restaurantBackOffice}/suppliers/${supplierId}/ingredients`)
      .set('Authorization', token)
      .send({ name: `${TEST_PREFIX} ${name}`, stockQuantity })
      .expect(201);
    return response.body as IngredientResponseDto;
  }

  function setIngredients(productId: string, ingredientIds: string[]) {
    return request(server())
      .put(productIngredientsUrl(productId))
      .set('Authorization', ownerToken)
      .send({ ingredientIds });
  }

  beforeAll(async () => {
    useTestAuthKeys();
    app = await createTestApp();

    const products = app.get(DataSource).getRepository(Product);
    product = await products.findOneOrFail({
      where: { category: { restaurantId: greenKitchen.id } },
      order: { name: 'ASC' },
    });
    sakuraProduct = await products.findOneOrFail({
      where: { category: { restaurantId: sakura.id } },
    });

    supplier = await createSupplier(backOffice, ownerToken);
    tomato = await createIngredient(
      backOffice,
      ownerToken,
      supplier.id,
      'Tomate',
      2,
    );
    basil = await createIngredient(
      backOffice,
      ownerToken,
      supplier.id,
      'Basilic',
      12,
    );

    const sakuraSupplier = await createSupplier(
      sakuraBackOffice,
      otherOwnerToken,
    );
    sakuraRice = await createIngredient(
      sakuraBackOffice,
      otherOwnerToken,
      sakuraSupplier.id,
      'Riz',
      10,
    );
  });

  afterAll(async () => {
    const dataSource = app.get(DataSource);
    await dataSource.query(
      `DELETE FROM product_ingredients WHERE ingredient_id IN
        (SELECT id FROM ingredients WHERE name LIKE $1)`,
      [`${TEST_PREFIX}%`],
    );
    await dataSource
      .getRepository(Supplier)
      .delete({ name: Like(`${TEST_PREFIX}%`) });
    await app.close();
  });

  it('remplace les ingrédients d’un plat et les renvoie triés avec leur stock', async () => {
    const response = await setIngredients(product.id, [
      tomato.id,
      basil.id,
    ]).expect(200);

    expect(response.body).toEqual([
      {
        id: basil.id,
        name: basil.name,
        stockQuantity: 12,
        stockStatus: 'ok',
        supplier: { id: supplier.id, name: supplier.name },
      },
      {
        id: tomato.id,
        name: tomato.name,
        stockQuantity: 2,
        stockStatus: 'low',
        supplier: { id: supplier.id, name: supplier.name },
      },
    ]);

    await setIngredients(product.id, [tomato.id]).expect(200);
    const current = await request(server())
      .get(productIngredientsUrl(product.id))
      .set('Authorization', ownerToken)
      .expect(200);
    expect(
      (current.body as RestaurantIngredientResponseDto[]).map(
        (ingredient) => ingredient.id,
      ),
    ).toEqual([tomato.id]);

    await setIngredients(product.id, []).expect(200);
  });

  it('reflète le stock modifié depuis le fournisseur', async () => {
    await setIngredients(product.id, [basil.id]).expect(200);
    try {
      await request(server())
        .patch(`${backOffice}/suppliers/${supplier.id}/ingredients/${basil.id}`)
        .set('Authorization', ownerToken)
        .send({ stockQuantity: 0 })
        .expect(200);

      const response = await request(server())
        .get(productIngredientsUrl(product.id))
        .set('Authorization', ownerToken)
        .expect(200);
      expect(response.body).toMatchObject([
        { id: basil.id, stockQuantity: 0, stockStatus: 'out_of_stock' },
      ]);
    } finally {
      await setIngredients(product.id, []).expect(200);
    }
  });

  it('refuse la suppression d’un ingrédient utilisé par un plat (409)', async () => {
    await setIngredients(product.id, [tomato.id]).expect(200);
    try {
      await request(server())
        .delete(
          `${backOffice}/suppliers/${supplier.id}/ingredients/${tomato.id}`,
        )
        .set('Authorization', ownerToken)
        .expect(409);
    } finally {
      await setIngredients(product.id, []).expect(200);
    }
  });

  it('refuse l’ingrédient d’un autre restaurant (400)', async () => {
    const response = await setIngredients(product.id, [
      tomato.id,
      sakuraRice.id,
    ]).expect(400);
    expect((response.body as { message: string }).message).toContain(
      sakuraRice.id,
    );
  });

  it('refuse un corps invalide (400)', async () => {
    await setIngredients(product.id, ['pas-un-uuid']).expect(400);
    await request(server())
      .put(productIngredientsUrl(product.id))
      .set('Authorization', ownerToken)
      .send({ ingredientIds: [], stockQuantity: 3 })
      .expect(400);
  });

  it('renvoie 404 pour un plat d’un autre restaurant', async () => {
    await setIngredients(sakuraProduct.id, []).expect(404);
    await request(server())
      .get(productIngredientsUrl(sakuraProduct.id))
      .set('Authorization', ownerToken)
      .expect(404);
  });

  it('refuse un franchisé sur le restaurant d’un autre (403)', async () => {
    await request(server())
      .get(productIngredientsUrl(product.id))
      .set('Authorization', otherOwnerToken)
      .expect(403);
  });
});
