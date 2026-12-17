import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { DataSource, Like } from 'typeorm';
import { UserRole } from '../src/auth/user-role.enum';
import { SEED_RESTAURANTS } from '../src/database/seeds/data/restaurants';
import { IngredientResponseDto } from '../src/ingredients/dto/ingredient-response.dto';
import { Product } from '../src/products/entities/product.entity';
import { SupplierResponseDto } from '../src/suppliers/dto/supplier-response.dto';
import { Supplier } from '../src/suppliers/entities/supplier.entity';
import { bearer, signTestToken, useTestAuthKeys } from './utils/auth-tokens';
import { createTestApp } from './utils/create-test-app';

const seedRestaurant = (slug: string) =>
  SEED_RESTAURANTS.find((restaurant) => restaurant.slug === slug)!;
const smash = seedRestaurant('smash-capitole');
const sakura = seedRestaurant('sakura-liege');

const TEST_PREFIX = 'E2E ingrédient';
const ownerToken = bearer(
  signTestToken({ sub: smash.ownerUserId, role: UserRole.FRANCHISEE }),
);
const otherOwnerToken = bearer(
  signTestToken({ sub: sakura.ownerUserId, role: UserRole.FRANCHISEE }),
);

describe('Ingrédients des fournisseurs (e2e)', () => {
  let app: INestApplication<App>;
  const suppliersUrl = `/v1/back-office/restaurants/${smash.id}/suppliers`;
  const sakuraSuppliersUrl = `/v1/back-office/restaurants/${sakura.id}/suppliers`;

  beforeAll(async () => {
    useTestAuthKeys();
    app = await createTestApp();
  });

  afterAll(async () => {
    await app
      .get(DataSource)
      .getRepository(Supplier)
      .delete({ name: Like(`${TEST_PREFIX}%`) });
    await app.close();
  });

  const server = () => app.getHttpServer();

  async function createSupplier(
    name: string,
    url = suppliersUrl,
    token = ownerToken,
  ): Promise<SupplierResponseDto> {
    const response = await request(server())
      .post(url)
      .set('Authorization', token)
      .send({ name: `${TEST_PREFIX} ${name}` })
      .expect(201);
    return response.body as SupplierResponseDto;
  }

  async function createIngredient(
    supplierId: string,
    name: string,
    stockQuantity = 10,
  ): Promise<IngredientResponseDto> {
    const response = await request(server())
      .post(`${suppliersUrl}/${supplierId}/ingredients`)
      .set('Authorization', ownerToken)
      .send({ name, stockQuantity })
      .expect(201);
    return response.body as IngredientResponseDto;
  }

  it.each([
    [12, 'ok'],
    [4, 'low'],
    [0, 'out_of_stock'],
  ])(
    'crée un ingrédient avec un stock de %i (%s)',
    async (stockQuantity, stockStatus) => {
      const supplier = await createSupplier(`stock ${stockQuantity}`);

      const ingredient = await createIngredient(
        supplier.id,
        'Cheddar',
        stockQuantity,
      );

      expect(ingredient).toEqual({
        id: expect.any(String) as string,
        name: 'Cheddar',
        stockQuantity,
        stockStatus,
      });
    },
  );

  it('liste les ingrédients du fournisseur, triés par nom', async () => {
    const supplier = await createSupplier('liste');
    const otherSupplier = await createSupplier('liste autre');
    await createIngredient(supplier.id, 'Pickles');
    await createIngredient(supplier.id, 'Bacon');
    await createIngredient(otherSupplier.id, 'Oignons');

    const response = await request(server())
      .get(`${suppliersUrl}/${supplier.id}/ingredients`)
      .set('Authorization', ownerToken)
      .expect(200);

    expect(
      (response.body as IngredientResponseDto[]).map((i) => i.name),
    ).toEqual(['Bacon', 'Pickles']);
  });

  it('refuse un nom déjà utilisé chez le fournisseur (409)', async () => {
    const supplier = await createSupplier('doublon');
    const otherSupplier = await createSupplier('doublon autre');
    await createIngredient(supplier.id, 'Steak haché');
    await createIngredient(otherSupplier.id, 'Steak haché');

    await request(server())
      .post(`${suppliersUrl}/${supplier.id}/ingredients`)
      .set('Authorization', ownerToken)
      .send({ name: 'Steak haché', stockQuantity: 3 })
      .expect(409);
  });

  it.each([
    [{ name: 'Pain', stockQuantity: -1 }],
    [{ name: 'Pain', stockQuantity: 1.5 }],
    [{ name: 'Pain' }],
    [{ name: 'Pain', stockQuantity: 3, unit: 'kg' }],
  ])('refuse le corps %j (400)', async (body) => {
    const supplier = await createSupplier(`invalide ${JSON.stringify(body)}`);

    await request(server())
      .post(`${suppliersUrl}/${supplier.id}/ingredients`)
      .set('Authorization', ownerToken)
      .send(body)
      .expect(400);
  });

  it('met à jour le stock et son état', async () => {
    const supplier = await createSupplier('mise à jour');
    const ingredient = await createIngredient(supplier.id, 'Tomates', 20);

    const response = await request(server())
      .patch(`${suppliersUrl}/${supplier.id}/ingredients/${ingredient.id}`)
      .set('Authorization', ownerToken)
      .send({ stockQuantity: 2 })
      .expect(200);

    expect(response.body).toEqual({
      id: ingredient.id,
      name: 'Tomates',
      stockQuantity: 2,
      stockStatus: 'low',
    });
  });

  it('supprime un ingrédient utilisé par aucun plat', async () => {
    const supplier = await createSupplier('suppression');
    const ingredient = await createIngredient(supplier.id, 'Salade');
    const ingredientUrl = `${suppliersUrl}/${supplier.id}/ingredients/${ingredient.id}`;

    await request(server())
      .delete(ingredientUrl)
      .set('Authorization', ownerToken)
      .expect(204);
    await request(server())
      .patch(ingredientUrl)
      .set('Authorization', ownerToken)
      .send({ stockQuantity: 1 })
      .expect(404);
  });

  it('refuse de supprimer un ingrédient utilisé par un plat (409)', async () => {
    const supplier = await createSupplier('utilisé');
    const ingredient = await createIngredient(supplier.id, 'Brioche');
    const dataSource = app.get(DataSource);
    const product = await dataSource.getRepository(Product).findOneOrFail({
      where: { category: { restaurantId: smash.id } },
    });
    const productIngredients = () =>
      dataSource
        .createQueryBuilder()
        .relation(Product, 'ingredients')
        .of(product.id);

    await productIngredients().add(ingredient.id);
    try {
      await request(server())
        .delete(`${suppliersUrl}/${supplier.id}/ingredients/${ingredient.id}`)
        .set('Authorization', ownerToken)
        .expect(409);
    } finally {
      await productIngredients().remove(ingredient.id);
    }
  });

  it('refuse de supprimer un fournisseur qui a encore des ingrédients (409)', async () => {
    const supplier = await createSupplier('avec ingrédients');
    await createIngredient(supplier.id, 'Sauce');

    await request(server())
      .delete(`${suppliersUrl}/${supplier.id}`)
      .set('Authorization', ownerToken)
      .expect(409);
  });

  it('renvoie 404 pour un fournisseur d’un autre restaurant', async () => {
    const sakuraSupplier = await createSupplier(
      'sakura',
      sakuraSuppliersUrl,
      otherOwnerToken,
    );

    await request(server())
      .get(`${suppliersUrl}/${sakuraSupplier.id}/ingredients`)
      .set('Authorization', ownerToken)
      .expect(404);
    await request(server())
      .post(`${suppliersUrl}/${sakuraSupplier.id}/ingredients`)
      .set('Authorization', ownerToken)
      .send({ name: 'Riz', stockQuantity: 3 })
      .expect(404);
  });

  it('renvoie 404 pour un ingrédient d’un autre fournisseur', async () => {
    const supplier = await createSupplier('ingrédient A');
    const otherSupplier = await createSupplier('ingrédient B');
    const ingredient = await createIngredient(otherSupplier.id, 'Frites');

    await request(server())
      .patch(`${suppliersUrl}/${supplier.id}/ingredients/${ingredient.id}`)
      .set('Authorization', ownerToken)
      .send({ stockQuantity: 1 })
      .expect(404);
  });

  it('refuse un franchisé sur le restaurant d’un autre (403)', async () => {
    const supplier = await createSupplier('intrus');

    await request(server())
      .get(`${suppliersUrl}/${supplier.id}/ingredients`)
      .set('Authorization', otherOwnerToken)
      .expect(403);
  });
});
