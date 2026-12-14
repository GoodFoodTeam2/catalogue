import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { DataSource, Like } from 'typeorm';
import { UserRole } from '../src/auth/user-role.enum';
import { SEED_RESTAURANTS } from '../src/database/seeds/data/restaurants';
import { IngredientResponseDto } from '../src/ingredients/dto/ingredient-response.dto';
import { Product } from '../src/products/entities/product.entity';
import { SupplierProductResponseDto } from '../src/suppliers/dto/supplier-product-response.dto';
import { SupplierResponseDto } from '../src/suppliers/dto/supplier-response.dto';
import { Supplier } from '../src/suppliers/entities/supplier.entity';
import { bearer, signTestToken, useTestAuthKeys } from './utils/auth-tokens';
import { createTestApp } from './utils/create-test-app';

const seedRestaurant = (slug: string) =>
  SEED_RESTAURANTS.find((restaurant) => restaurant.slug === slug)!;
const smash = seedRestaurant('smash-capitole');
const sakura = seedRestaurant('sakura-liege');

const TEST_PREFIX = 'E2E plat-fournisseur';
const ownerToken = bearer(
  signTestToken({ sub: smash.ownerUserId, role: UserRole.FRANCHISEE }),
);
const otherOwnerToken = bearer(
  signTestToken({ sub: sakura.ownerUserId, role: UserRole.FRANCHISEE }),
);

describe('Fournisseurs des plats, déduits des ingrédients (e2e)', () => {
  let app: INestApplication<App>;
  let product: Product;
  let otherProduct: Product;
  let sakuraProduct: Product;
  let bakery: SupplierResponseDto;
  let butcher: SupplierResponseDto;
  let idle: SupplierResponseDto;
  let bread: IngredientResponseDto;
  let bun: IngredientResponseDto;
  let beef: IngredientResponseDto;
  const backOffice = `/v1/back-office/restaurants/${smash.id}`;
  const sakuraBackOffice = `/v1/back-office/restaurants/${sakura.id}`;

  const server = () => app.getHttpServer();
  const productSuppliersUrl = (productId: string) =>
    `${backOffice}/products/${productId}/suppliers`;

  async function createSupplier(
    name: string,
    restaurantBackOffice = backOffice,
    token = ownerToken,
  ): Promise<SupplierResponseDto> {
    const response = await request(server())
      .post(`${restaurantBackOffice}/suppliers`)
      .set('Authorization', token)
      .send({ name: `${TEST_PREFIX} ${name}` })
      .expect(201);
    return response.body as SupplierResponseDto;
  }

  async function createIngredient(
    supplierId: string,
    name: string,
  ): Promise<IngredientResponseDto> {
    const response = await request(server())
      .post(`${backOffice}/suppliers/${supplierId}/ingredients`)
      .set('Authorization', ownerToken)
      .send({ name: `${TEST_PREFIX} ${name}`, stockQuantity: 10 })
      .expect(201);
    return response.body as IngredientResponseDto;
  }

  function setIngredients(productId: string, ingredientIds: string[]) {
    return request(server())
      .put(`${backOffice}/products/${productId}/ingredients`)
      .set('Authorization', ownerToken)
      .send({ ingredientIds })
      .expect(200);
  }

  async function getIds(path: string): Promise<string[]> {
    const response = await request(server())
      .get(path)
      .set('Authorization', ownerToken)
      .expect(200);
    return (response.body as { id: string }[]).map((item) => item.id);
  }

  beforeAll(async () => {
    useTestAuthKeys();
    app = await createTestApp();

    const products = app.get(DataSource).getRepository(Product);
    [product, otherProduct] = await products.find({
      where: { category: { restaurantId: smash.id } },
      order: { name: 'DESC' },
      take: 2,
    });
    sakuraProduct = await products.findOneOrFail({
      where: { category: { restaurantId: sakura.id } },
    });

    bakery = await createSupplier('B boulangerie');
    butcher = await createSupplier('A boucherie');
    idle = await createSupplier('sans ingrédient');
    bread = await createIngredient(bakery.id, 'Pain');
    bun = await createIngredient(bakery.id, 'Brioche');
    beef = await createIngredient(butcher.id, 'Bœuf');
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

  it('déduit les fournisseurs d’un plat de ses ingrédients, sans doublon, triés par nom', async () => {
    const before = await getIds(productSuppliersUrl(product.id));
    await setIngredients(product.id, [
      ...(await currentIngredientIds(product.id)),
      bread.id,
      bun.id,
      beef.id,
    ]);
    try {
      const after = await getIds(productSuppliersUrl(product.id));
      expect(after.filter((id) => !before.includes(id))).toEqual([
        butcher.id,
        bakery.id,
      ]);
    } finally {
      await removeTestIngredients(product.id);
    }
  });

  it('liste les plats d’un fournisseur à partir des ingrédients', async () => {
    await setIngredients(product.id, [
      ...(await currentIngredientIds(product.id)),
      bread.id,
    ]);
    await setIngredients(otherProduct.id, [
      ...(await currentIngredientIds(otherProduct.id)),
      bun.id,
    ]);
    try {
      const response = await request(server())
        .get(`${backOffice}/suppliers/${bakery.id}/products`)
        .set('Authorization', ownerToken)
        .expect(200);
      const products = response.body as SupplierProductResponseDto[];

      expect(products.map((item) => item.id).sort()).toEqual(
        [product.id, otherProduct.id].sort(),
      );
      expect(products.find((item) => item.id === product.id)).toEqual({
        id: product.id,
        name: product.name,
        isAvailable: product.isAvailable,
        category: {
          id: product.categoryId,
          name: expect.any(String) as string,
        },
      });
    } finally {
      await removeTestIngredients(product.id);
      await removeTestIngredients(otherProduct.id);
    }
  });

  it('renvoie une liste vide pour un fournisseur sans ingrédient', async () => {
    expect(await getIds(`${backOffice}/suppliers/${idle.id}/products`)).toEqual(
      [],
    );
  });

  it('n’expose plus de route pour modifier les fournisseurs d’un plat', async () => {
    await request(server())
      .put(productSuppliersUrl(product.id))
      .set('Authorization', ownerToken)
      .send({ supplierIds: [bakery.id] })
      .expect(404);
  });

  it('renvoie 404 pour un plat d’un autre restaurant', async () => {
    await request(server())
      .get(productSuppliersUrl(sakuraProduct.id))
      .set('Authorization', ownerToken)
      .expect(404);
  });

  it('renvoie 404 pour les plats d’un fournisseur d’un autre restaurant', async () => {
    const sakuraSupplier = await createSupplier(
      'sakura',
      sakuraBackOffice,
      otherOwnerToken,
    );

    await request(server())
      .get(`${backOffice}/suppliers/${sakuraSupplier.id}/products`)
      .set('Authorization', ownerToken)
      .expect(404);
  });

  it('refuse un franchisé sur le restaurant d’un autre (403)', async () => {
    await request(server())
      .get(productSuppliersUrl(product.id))
      .set('Authorization', otherOwnerToken)
      .expect(403);
  });

  async function currentIngredientIds(productId: string): Promise<string[]> {
    return getIds(`${backOffice}/products/${productId}/ingredients`);
  }

  async function removeTestIngredients(productId: string): Promise<void> {
    const testIds = new Set([bread.id, bun.id, beef.id]);
    const remaining = (await currentIngredientIds(productId)).filter(
      (id) => !testIds.has(id),
    );
    await setIngredients(productId, remaining);
  }
});
