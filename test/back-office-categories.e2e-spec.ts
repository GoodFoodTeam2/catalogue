import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { DataSource, Like } from 'typeorm';
import { UserRole } from '../src/auth/user-role.enum';
import { CategoryResponseDto } from '../src/categories/dto/category-response.dto';
import { MenuCategory } from '../src/categories/entities/menu-category.entity';
import { SEED_RESTAURANTS } from '../src/database/seeds/data/restaurants';
import { ProductSummaryResponseDto } from '../src/products/dto/product-summary-response.dto';
import { bearer, signTestToken, useTestAuthKeys } from './utils/auth-tokens';
import { createTestApp } from './utils/create-test-app';

const seedRestaurant = (slug: string) =>
  SEED_RESTAURANTS.find((restaurant) => restaurant.slug === slug)!;
const smash = seedRestaurant('smash-capitole');
const sakura = seedRestaurant('sakura-liege');

const TEST_PREFIX = 'E2E catégorie';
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

describe('Back-office des catégories (e2e)', () => {
  let app: INestApplication<App>;
  const url = `/v1/back-office/restaurants/${smash.id}/categories`;

  beforeAll(async () => {
    useTestAuthKeys();
    app = await createTestApp();
  });

  afterAll(async () => {
    await app
      .get(DataSource)
      .getRepository(MenuCategory)
      .delete({ name: Like(`${TEST_PREFIX}%`) });
    await app.close();
  });

  const server = () => app.getHttpServer();

  async function createCategory(name: string): Promise<CategoryResponseDto> {
    const response = await request(server())
      .post(url)
      .set('Authorization', ownerToken)
      .send({ name })
      .expect(201);
    return response.body as CategoryResponseDto;
  }

  it('liste toutes les catégories du restaurant', async () => {
    const response = await request(server())
      .get(url)
      .set('Authorization', ownerToken)
      .expect(200);
    const names = (response.body as CategoryResponseDto[]).map(
      (category) => category.name,
    );

    expect(names).toEqual(
      expect.arrayContaining(['Smash burgers', 'Desserts', 'Boissons']),
    );
  });

  it('crée une catégorie active par défaut', async () => {
    const category = await createCategory(`${TEST_PREFIX} création`);

    expect(category).toEqual({
      id: expect.any(String) as string,
      name: `${TEST_PREFIX} création`,
      description: null,
      isActive: true,
    });
  });

  it('refuse un nom déjà utilisé dans le restaurant (409)', async () => {
    await request(server())
      .post(url)
      .set('Authorization', ownerToken)
      .send({ name: 'Desserts' })
      .expect(409);
  });

  it('refuse un corps invalide (400)', async () => {
    await request(server())
      .post(url)
      .set('Authorization', ownerToken)
      .send({ name: '' })
      .expect(400);
  });

  it('modifie le nom et la description', async () => {
    const category = await createCategory(`${TEST_PREFIX} à renommer`);

    const response = await request(server())
      .patch(`${url}/${category.id}`)
      .set('Authorization', ownerToken)
      .send({
        name: `${TEST_PREFIX} renommée`,
        description: 'Nouvelle description',
      })
      .expect(200);

    expect(response.body).toMatchObject({
      id: category.id,
      name: `${TEST_PREFIX} renommée`,
      description: 'Nouvelle description',
      isActive: true,
    });
  });

  it('refuse de renommer avec un nom déjà pris (409)', async () => {
    const category = await createCategory(`${TEST_PREFIX} doublon`);

    await request(server())
      .patch(`${url}/${category.id}`)
      .set('Authorization', ownerToken)
      .send({ name: 'Boissons' })
      .expect(409);
  });

  it('masque sur la carte client les produits d’une catégorie désactivée', async () => {
    const categories = (
      await request(server()).get(url).set('Authorization', ownerToken)
    ).body as CategoryResponseDto[];
    const desserts = categories.find(
      (category) => category.name === 'Desserts',
    )!;
    const publicProducts = async () =>
      (
        await request(server())
          .get('/v1/restaurants/smash-capitole/products')
          .expect(200)
      ).body as ProductSummaryResponseDto[];

    try {
      await request(server())
        .patch(`${url}/${desserts.id}`)
        .set('Authorization', ownerToken)
        .send({ isActive: false })
        .expect(200);

      const names = (await publicProducts()).map((product) => product.name);
      expect(names).not.toContain('Milkshake vanille');
    } finally {
      await request(server())
        .patch(`${url}/${desserts.id}`)
        .set('Authorization', ownerToken)
        .send({ isActive: true })
        .expect(200);
    }

    const names = (await publicProducts()).map((product) => product.name);
    expect(names).toContain('Milkshake vanille');
  });

  it('supprime une catégorie vide', async () => {
    const category = await createCategory(`${TEST_PREFIX} à supprimer`);

    await request(server())
      .delete(`${url}/${category.id}`)
      .set('Authorization', ownerToken)
      .expect(204);
    await request(server())
      .patch(`${url}/${category.id}`)
      .set('Authorization', ownerToken)
      .send({ isActive: false })
      .expect(404);
  });

  it('refuse de supprimer une catégorie qui contient des produits (409)', async () => {
    const categories = (
      await request(server()).get(url).set('Authorization', ownerToken)
    ).body as CategoryResponseDto[];
    const burgers = categories.find(
      (category) => category.name === 'Smash burgers',
    )!;

    await request(server())
      .delete(`${url}/${burgers.id}`)
      .set('Authorization', ownerToken)
      .expect(409);
  });

  it('renvoie 404 pour une catégorie d’un autre restaurant', async () => {
    const sakuraCategories = (
      await request(server())
        .get(`/v1/back-office/restaurants/${sakura.id}/categories`)
        .set('Authorization', otherOwnerToken)
        .expect(200)
    ).body as CategoryResponseDto[];

    await request(server())
      .patch(`${url}/${sakuraCategories[0].id}`)
      .set('Authorization', ownerToken)
      .send({ isActive: false })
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
