import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { DataSource, Like } from 'typeorm';
import { UserRole } from '../src/auth/user-role.enum';
import { SEED_RESTAURANTS } from '../src/database/seeds/data/restaurants';
import { Product } from '../src/products/entities/product.entity';
import { SupplierResponseDto } from '../src/suppliers/dto/supplier-response.dto';
import { Supplier } from '../src/suppliers/entities/supplier.entity';
import { bearer, signTestToken, useTestAuthKeys } from './utils/auth-tokens';
import { createTestApp } from './utils/create-test-app';

const seedRestaurant = (slug: string) =>
  SEED_RESTAURANTS.find((restaurant) => restaurant.slug === slug)!;
const smash = seedRestaurant('smash-capitole');
const sakura = seedRestaurant('sakura-liege');

const TEST_PREFIX = 'E2E fournisseur';
const ownerToken = bearer(
  signTestToken({ sub: smash.ownerUserId, role: UserRole.FRANCHISEE }),
);
const otherOwnerToken = bearer(
  signTestToken({ sub: sakura.ownerUserId, role: UserRole.FRANCHISEE }),
);
const adminToken = bearer(
  signTestToken({
    sub: '01a181e3-0000-7000-8000-00000000ad01',
    role: UserRole.ADMIN,
  }),
);

describe('Back-office des fournisseurs (e2e)', () => {
  let app: INestApplication<App>;
  const url = `/v1/back-office/restaurants/${smash.id}/suppliers`;
  const sakuraUrl = `/v1/back-office/restaurants/${sakura.id}/suppliers`;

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
    restaurantUrl = url,
    token = ownerToken,
  ): Promise<SupplierResponseDto> {
    const response = await request(server())
      .post(restaurantUrl)
      .set('Authorization', token)
      .send({ name })
      .expect(201);
    return response.body as SupplierResponseDto;
  }

  it('crée un fournisseur avec ses coordonnées', async () => {
    const response = await request(server())
      .post(url)
      .set('Authorization', ownerToken)
      .send({
        name: `${TEST_PREFIX} complet`,
        contactName: 'Jeanne Martin',
        email: 'contact@boulangerie-martin.fr',
        phone: '+33561000000',
        notes: 'Livraison le matin',
      })
      .expect(201);

    expect(response.body).toEqual({
      id: expect.any(String) as string,
      name: `${TEST_PREFIX} complet`,
      contactName: 'Jeanne Martin',
      email: 'contact@boulangerie-martin.fr',
      phone: '+33561000000',
      notes: 'Livraison le matin',
    });
  });

  it('liste uniquement les fournisseurs du restaurant, triés par nom', async () => {
    await createSupplier(`${TEST_PREFIX} B liste`);
    await createSupplier(`${TEST_PREFIX} A liste`);
    await createSupplier(
      `${TEST_PREFIX} autre restaurant`,
      sakuraUrl,
      otherOwnerToken,
    );

    const response = await request(server())
      .get(url)
      .set('Authorization', ownerToken)
      .expect(200);
    const names = (response.body as SupplierResponseDto[]).map(
      (supplier) => supplier.name,
    );

    expect(names).not.toContain(`${TEST_PREFIX} autre restaurant`);
    expect(names.indexOf(`${TEST_PREFIX} A liste`)).toBeLessThan(
      names.indexOf(`${TEST_PREFIX} B liste`),
    );
  });

  it('refuse un nom déjà utilisé dans le restaurant (409)', async () => {
    await createSupplier(`${TEST_PREFIX} doublon`);

    await request(server())
      .post(url)
      .set('Authorization', ownerToken)
      .send({ name: `${TEST_PREFIX} doublon` })
      .expect(409);
  });

  it('accepte le même nom dans un autre restaurant', async () => {
    await createSupplier(`${TEST_PREFIX} partagé`);
    await createSupplier(`${TEST_PREFIX} partagé`, sakuraUrl, otherOwnerToken);
  });

  it('refuse un corps invalide (400)', async () => {
    await request(server())
      .post(url)
      .set('Authorization', ownerToken)
      .send({ name: `${TEST_PREFIX} invalide`, phone: '05 61 00 00 00' })
      .expect(400);
  });

  it('modifie les coordonnées et efface les notes', async () => {
    const supplier = await createSupplier(`${TEST_PREFIX} à modifier`);

    const response = await request(server())
      .patch(`${url}/${supplier.id}`)
      .set('Authorization', ownerToken)
      .send({ email: 'commandes@primeur.fr', notes: null })
      .expect(200);

    expect(response.body).toMatchObject({
      id: supplier.id,
      name: `${TEST_PREFIX} à modifier`,
      email: 'commandes@primeur.fr',
      notes: null,
    });
  });

  it('refuse de renommer avec un nom déjà pris (409)', async () => {
    await createSupplier(`${TEST_PREFIX} pris`);
    const supplier = await createSupplier(`${TEST_PREFIX} à renommer`);

    await request(server())
      .patch(`${url}/${supplier.id}`)
      .set('Authorization', ownerToken)
      .send({ name: `${TEST_PREFIX} pris` })
      .expect(409);
  });

  it('supprime un fournisseur associé à aucun plat', async () => {
    const supplier = await createSupplier(`${TEST_PREFIX} à supprimer`);

    await request(server())
      .delete(`${url}/${supplier.id}`)
      .set('Authorization', ownerToken)
      .expect(204);
    await request(server())
      .patch(`${url}/${supplier.id}`)
      .set('Authorization', ownerToken)
      .send({ notes: 'Supprimé' })
      .expect(404);
  });

  it('refuse de supprimer un fournisseur associé à un plat (409)', async () => {
    const supplier = await createSupplier(`${TEST_PREFIX} associé`);
    const dataSource = app.get(DataSource);
    const product = await dataSource.getRepository(Product).findOneOrFail({
      where: { category: { restaurantId: smash.id } },
    });
    const productSuppliers = () =>
      dataSource
        .createQueryBuilder()
        .relation(Product, 'suppliers')
        .of(product.id);

    await productSuppliers().add(supplier.id);
    try {
      await request(server())
        .delete(`${url}/${supplier.id}`)
        .set('Authorization', ownerToken)
        .expect(409);
    } finally {
      await productSuppliers().remove(supplier.id);
    }
  });

  it('renvoie 404 pour un fournisseur d’un autre restaurant', async () => {
    const sakuraSupplier = await createSupplier(
      `${TEST_PREFIX} sakura`,
      sakuraUrl,
      otherOwnerToken,
    );

    await request(server())
      .patch(`${url}/${sakuraSupplier.id}`)
      .set('Authorization', ownerToken)
      .send({ notes: 'Intrusion' })
      .expect(404);
    await request(server())
      .delete(`${url}/${sakuraSupplier.id}`)
      .set('Authorization', ownerToken)
      .expect(404);
  });

  it('refuse un franchisé sur le restaurant d’un autre (403)', async () => {
    await request(server())
      .get(url)
      .set('Authorization', otherOwnerToken)
      .expect(403);
  });

  it('autorise un administrateur', async () => {
    await request(server())
      .get(url)
      .set('Authorization', adminToken)
      .expect(200);
  });

  it('refuse une requête sans jeton (401)', async () => {
    await request(server()).get(url).expect(401);
  });
});
