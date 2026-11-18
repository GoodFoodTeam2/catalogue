import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { DataSource, Like } from 'typeorm';
import { UserRole } from '../src/auth/user-role.enum';
import { SEED_RESTAURANTS } from '../src/database/seeds/data/restaurants';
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

describe('Fournisseurs des plats (e2e)', () => {
  let app: INestApplication<App>;
  let smashProducts: Product[];
  let sakuraProduct: Product;
  const backOffice = `/v1/back-office/restaurants/${smash.id}`;
  const sakuraBackOffice = `/v1/back-office/restaurants/${sakura.id}`;

  beforeAll(async () => {
    useTestAuthKeys();
    app = await createTestApp();

    const products = app.get(DataSource).getRepository(Product);
    smashProducts = await products.find({
      where: { category: { restaurantId: smash.id } },
      order: { name: 'ASC' },
      take: 2,
    });
    sakuraProduct = await products.findOneOrFail({
      where: { category: { restaurantId: sakura.id } },
    });
  });

  afterAll(async () => {
    const dataSource = app.get(DataSource);
    await dataSource.query(
      `DELETE FROM product_suppliers WHERE supplier_id IN
        (SELECT id FROM suppliers WHERE name LIKE $1)`,
      [`${TEST_PREFIX}%`],
    );
    await dataSource
      .getRepository(Supplier)
      .delete({ name: Like(`${TEST_PREFIX}%`) });
    await app.close();
  });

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
      .send({ name })
      .expect(201);
    return response.body as SupplierResponseDto;
  }

  function setSuppliers(productId: string, supplierIds: string[]) {
    return request(server())
      .put(productSuppliersUrl(productId))
      .set('Authorization', ownerToken)
      .send({ supplierIds });
  }

  it('remplace les fournisseurs d’un plat et les renvoie triés', async () => {
    const [product] = smashProducts;
    const bakery = await createSupplier(`${TEST_PREFIX} B boulangerie`);
    const butcher = await createSupplier(`${TEST_PREFIX} A boucherie`);

    const response = await setSuppliers(product.id, [
      bakery.id,
      butcher.id,
    ]).expect(200);
    expect(
      (response.body as SupplierResponseDto[]).map((supplier) => supplier.id),
    ).toEqual([butcher.id, bakery.id]);

    await setSuppliers(product.id, [bakery.id]).expect(200);
    const current = await request(server())
      .get(productSuppliersUrl(product.id))
      .set('Authorization', ownerToken)
      .expect(200);
    expect(
      (current.body as SupplierResponseDto[]).map((supplier) => supplier.id),
    ).toEqual([bakery.id]);

    await setSuppliers(product.id, []).expect(200);
  });

  it('liste les plats d’un fournisseur', async () => {
    const [first, second] = smashProducts;
    const supplier = await createSupplier(`${TEST_PREFIX} primeur`);
    await setSuppliers(first.id, [supplier.id]).expect(200);
    await setSuppliers(second.id, [supplier.id]).expect(200);

    const response = await request(server())
      .get(`${backOffice}/suppliers/${supplier.id}/products`)
      .set('Authorization', ownerToken)
      .expect(200);
    const products = response.body as SupplierProductResponseDto[];

    expect(products.map((product) => product.id)).toEqual([
      first.id,
      second.id,
    ]);
    expect(products[0]).toEqual({
      id: first.id,
      name: first.name,
      isAvailable: first.isAvailable,
      category: {
        id: first.categoryId,
        name: expect.any(String) as string,
      },
    });

    await setSuppliers(first.id, []).expect(200);
    await setSuppliers(second.id, []).expect(200);
  });

  it('renvoie une liste vide pour un fournisseur sans plat', async () => {
    const supplier = await createSupplier(`${TEST_PREFIX} sans plat`);

    const response = await request(server())
      .get(`${backOffice}/suppliers/${supplier.id}/products`)
      .set('Authorization', ownerToken)
      .expect(200);
    expect(response.body).toEqual([]);
  });

  it('refuse le fournisseur d’un autre restaurant (400)', async () => {
    const sakuraSupplier = await createSupplier(
      `${TEST_PREFIX} sakura`,
      sakuraBackOffice,
      otherOwnerToken,
    );

    const response = await setSuppliers(smashProducts[0].id, [
      sakuraSupplier.id,
    ]).expect(400);
    expect((response.body as { message: string }).message).toContain(
      sakuraSupplier.id,
    );
  });

  it('refuse un corps invalide (400)', async () => {
    await setSuppliers(smashProducts[0].id, ['pas-un-uuid']).expect(400);
  });

  it('renvoie 404 pour un plat d’un autre restaurant', async () => {
    await setSuppliers(sakuraProduct.id, []).expect(404);
    await request(server())
      .get(productSuppliersUrl(sakuraProduct.id))
      .set('Authorization', ownerToken)
      .expect(404);
  });

  it('renvoie 404 pour les plats d’un fournisseur d’un autre restaurant', async () => {
    const sakuraSupplier = await createSupplier(
      `${TEST_PREFIX} sakura plats`,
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
      .get(productSuppliersUrl(smashProducts[0].id))
      .set('Authorization', otherOwnerToken)
      .expect(403);
  });
});
