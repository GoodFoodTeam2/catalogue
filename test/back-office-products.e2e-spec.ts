import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { DataSource, Like } from 'typeorm';
import { UserRole } from '../src/auth/user-role.enum';
import { CategoryResponseDto } from '../src/categories/dto/category-response.dto';
import { SEED_RESTAURANTS } from '../src/database/seeds/data/restaurants';
import { ProductDetailResponseDto } from '../src/products/dto/product-detail-response.dto';
import { ProductSummaryResponseDto } from '../src/products/dto/product-summary-response.dto';
import { Product } from '../src/products/entities/product.entity';
import { bearer, signTestToken, useTestAuthKeys } from './utils/auth-tokens';
import { createTestApp } from './utils/create-test-app';

const seedRestaurant = (slug: string) =>
  SEED_RESTAURANTS.find((restaurant) => restaurant.slug === slug)!;
const smash = seedRestaurant('smash-capitole');
const sakura = seedRestaurant('sakura-liege');

const TEST_PREFIX = 'E2E produit';
const ownerToken = bearer(
  signTestToken({ sub: smash.ownerUserId, role: UserRole.FRANCHISEE }),
);
const otherOwnerToken = bearer(
  signTestToken({ sub: sakura.ownerUserId, role: UserRole.FRANCHISEE }),
);

describe('Back-office des produits (e2e)', () => {
  let app: INestApplication<App>;
  let categoryIds: Record<string, string>;
  const url = `/v1/back-office/restaurants/${smash.id}/products`;

  beforeAll(async () => {
    useTestAuthKeys();
    app = await createTestApp();

    const categories = (
      await request(app.getHttpServer())
        .get(`/v1/back-office/restaurants/${smash.id}/categories`)
        .set('Authorization', ownerToken)
        .expect(200)
    ).body as CategoryResponseDto[];
    categoryIds = Object.fromEntries(
      categories.map((category) => [category.name, category.id]),
    );
  });

  afterAll(async () => {
    await app
      .get(DataSource)
      .getRepository(Product)
      .delete({ name: Like(`${TEST_PREFIX}%`) });
    await app.close();
  });

  const server = () => app.getHttpServer();

  async function createProduct(
    body: Record<string, unknown> = {},
  ): Promise<ProductDetailResponseDto> {
    const response = await request(server())
      .post(url)
      .set('Authorization', ownerToken)
      .send({
        categoryId: categoryIds['Smash burgers'],
        name: `${TEST_PREFIX} ${Math.random().toString(36).slice(2, 8)}`,
        priceCents: 1290,
        ...body,
      })
      .expect(201);
    return response.body as ProductDetailResponseDto;
  }

  const publicProducts = async () =>
    (
      await request(server())
        .get('/v1/restaurants/smash-capitole/products')
        .expect(200)
    ).body as ProductSummaryResponseDto[];

  it('liste tous les produits du restaurant', async () => {
    const response = await request(server())
      .get(url)
      .set('Authorization', ownerToken)
      .expect(200);

    expect(
      (response.body as ProductSummaryResponseDto[]).map(
        (product) => product.name,
      ),
    ).toContain('Le Classic Smash');
  });

  it('crée un produit visible sur la carte client', async () => {
    const product = await createProduct({
      name: `${TEST_PREFIX} création`,
      description: 'Pain brioché, poulet frit',
      imageUrl: 'https://cdn.goodfood.example/e2e.jpg',
      isVegetarian: false,
      allergens: ['gluten', 'eggs'],
    });

    expect(product).toMatchObject({
      name: `${TEST_PREFIX} création`,
      description: 'Pain brioché, poulet frit',
      priceCents: 1290,
      imageUrl: 'https://cdn.goodfood.example/e2e.jpg',
      isAvailable: true,
      hasOptions: false,
      optionGroups: [],
      category: { id: categoryIds['Smash burgers'] },
    });
    expect(product.allergens.map((allergen) => allergen.code).sort()).toEqual([
      'eggs',
      'gluten',
    ]);
    expect((await publicProducts()).map((p) => p.id)).toContain(product.id);
  });

  it('renvoie la fiche détaillée avec les options', async () => {
    const products = (
      await request(server()).get(url).set('Authorization', ownerToken)
    ).body as ProductSummaryResponseDto[];
    const burger = products.find((p) => p.name === 'Le Classic Smash')!;

    const response = await request(server())
      .get(`${url}/${burger.id}`)
      .set('Authorization', ownerToken)
      .expect(200);

    expect(
      (response.body as ProductDetailResponseDto).optionGroups.length,
    ).toBeGreaterThan(0);
  });

  it('désactive un produit : il reste visible, en rupture', async () => {
    const product = await createProduct();

    await request(server())
      .patch(`${url}/${product.id}`)
      .set('Authorization', ownerToken)
      .send({ isAvailable: false })
      .expect(200);

    expect(
      (await publicProducts()).find((p) => p.id === product.id),
    ).toMatchObject({ isAvailable: false });
  });

  it('modifie les champs et remplace la liste d’allergènes', async () => {
    const product = await createProduct({ allergens: ['gluten', 'milk'] });

    const response = await request(server())
      .patch(`${url}/${product.id}`)
      .set('Authorization', ownerToken)
      .send({
        priceCents: 1490,
        description: null,
        allergens: ['sesame'],
      })
      .expect(200);
    const updated = response.body as ProductDetailResponseDto;

    expect(updated).toMatchObject({
      name: product.name,
      priceCents: 1490,
      description: null,
    });
    expect(updated.allergens.map((allergen) => allergen.code)).toEqual([
      'sesame',
    ]);
  });

  it('déplace un produit dans une autre catégorie', async () => {
    const product = await createProduct();

    const response = await request(server())
      .patch(`${url}/${product.id}`)
      .set('Authorization', ownerToken)
      .send({ categoryId: categoryIds['Desserts'] })
      .expect(200);

    expect((response.body as ProductDetailResponseDto).category).toEqual({
      id: categoryIds['Desserts'],
      name: 'Desserts',
    });
  });

  it('refuse une catégorie d’un autre restaurant (400)', async () => {
    const sakuraCategories = (
      await request(server())
        .get(`/v1/back-office/restaurants/${sakura.id}/categories`)
        .set('Authorization', otherOwnerToken)
    ).body as CategoryResponseDto[];

    await request(server())
      .post(url)
      .set('Authorization', ownerToken)
      .send({
        categoryId: sakuraCategories[0].id,
        name: `${TEST_PREFIX} intrus`,
        priceCents: 100,
      })
      .expect(400);
  });

  it('refuse un nom déjà utilisé dans la catégorie (409)', async () => {
    await request(server())
      .post(url)
      .set('Authorization', ownerToken)
      .send({
        categoryId: categoryIds['Smash burgers'],
        name: 'Le Classic Smash',
        priceCents: 100,
      })
      .expect(409);
  });

  it('refuse un corps invalide (400)', async () => {
    await request(server())
      .post(url)
      .set('Authorization', ownerToken)
      .send({ categoryId: categoryIds['Desserts'], name: 'X', priceCents: -5 })
      .expect(400);
  });

  it('supprime définitivement un produit', async () => {
    const product = await createProduct();

    await request(server())
      .delete(`${url}/${product.id}`)
      .set('Authorization', ownerToken)
      .expect(204);
    await request(server())
      .get(`${url}/${product.id}`)
      .set('Authorization', ownerToken)
      .expect(404);
    expect((await publicProducts()).map((p) => p.id)).not.toContain(product.id);
  });

  it('renvoie 404 pour un produit d’un autre restaurant', async () => {
    const sakuraProducts = (
      await request(server())
        .get(`/v1/back-office/restaurants/${sakura.id}/products`)
        .set('Authorization', otherOwnerToken)
        .expect(200)
    ).body as ProductSummaryResponseDto[];

    await request(server())
      .patch(`${url}/${sakuraProducts[0].id}`)
      .set('Authorization', ownerToken)
      .send({ isAvailable: false })
      .expect(404);
  });

  it('refuse un franchisé sur le restaurant d’un autre (403)', async () => {
    await request(server())
      .get(url)
      .set('Authorization', otherOwnerToken)
      .expect(403);
  });

  it('refuse une requête sans jeton (401)', async () => {
    await request(server()).post(url).send({}).expect(401);
  });
});
