import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { DataSource, Like } from 'typeorm';
import { UserRole } from '../src/auth/user-role.enum';
import { CategoryResponseDto } from '../src/categories/dto/category-response.dto';
import { SEED_RESTAURANTS } from '../src/database/seeds/data/restaurants';
import {
  ProductDetailResponseDto,
  ProductOptionResponseDto,
} from '../src/products/dto/product-detail-response.dto';
import { ProductSummaryResponseDto } from '../src/products/dto/product-summary-response.dto';
import { Product } from '../src/products/entities/product.entity';
import { bearer, signTestToken, useTestAuthKeys } from './utils/auth-tokens';
import { createTestApp } from './utils/create-test-app';

const seedRestaurant = (slug: string) =>
  SEED_RESTAURANTS.find((restaurant) => restaurant.slug === slug)!;
const smash = seedRestaurant('smash-capitole');
const sakura = seedRestaurant('sakura-liege');

const TEST_PRODUCT = 'E2E options';
const ownerToken = bearer(
  signTestToken({ sub: smash.ownerUserId, role: UserRole.FRANCHISEE }),
);
const otherOwnerToken = bearer(
  signTestToken({ sub: sakura.ownerUserId, role: UserRole.FRANCHISEE }),
);

const sauces = {
  label: 'Sauce',
  description: '1 ou 2 sauces',
  minSelections: 1,
  maxSelections: 2,
  choices: [
    { label: 'Ketchup' },
    { label: 'Mayonnaise' },
    { label: 'Sauce truffe', priceDeltaCents: 120 },
  ],
};

describe('Back-office des options (e2e)', () => {
  let app: INestApplication<App>;
  let productId: string;
  let optionsUrl: string;

  beforeAll(async () => {
    useTestAuthKeys();
    app = await createTestApp();

    const categories = (
      await request(app.getHttpServer())
        .get(`/v1/back-office/restaurants/${smash.id}/categories`)
        .set('Authorization', ownerToken)
    ).body as CategoryResponseDto[];
    const product = (
      await request(app.getHttpServer())
        .post(`/v1/back-office/restaurants/${smash.id}/products`)
        .set('Authorization', ownerToken)
        .send({
          categoryId: categories.find((c) => c.name === 'À côté')!.id,
          name: TEST_PRODUCT,
          priceCents: 400,
        })
        .expect(201)
    ).body as ProductDetailResponseDto;
    productId = product.id;
    optionsUrl = `/v1/back-office/restaurants/${smash.id}/products/${productId}/options`;
  });

  afterAll(async () => {
    await app
      .get(DataSource)
      .getRepository(Product)
      .delete({ name: Like(`${TEST_PRODUCT}%`) });
    await app.close();
  });

  const server = () => app.getHttpServer();

  async function createOption(
    body: object = sauces,
  ): Promise<ProductOptionResponseDto> {
    const response = await request(server())
      .post(optionsUrl)
      .set('Authorization', ownerToken)
      .send(body)
      .expect(201);
    return response.body as ProductOptionResponseDto;
  }

  const publicDetail = async () =>
    (
      await request(server())
        .get(`/v1/restaurants/smash-capitole/products/${productId}`)
        .expect(200)
    ).body as ProductDetailResponseDto;

  it('crée une option avec ses choix, visible sur la fiche client', async () => {
    const option = await createOption();

    expect(option).toMatchObject({
      label: 'Sauce',
      description: '1 ou 2 sauces',
      minSelections: 1,
      maxSelections: 2,
    });
    expect(option.choices).toHaveLength(3);
    expect(option.choices).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          label: 'Ketchup',
          priceDeltaCents: 0,
          isAvailable: true,
        }),
        expect.objectContaining({ label: 'Mayonnaise' }),
        expect.objectContaining({
          label: 'Sauce truffe',
          priceDeltaCents: 120,
        }),
      ]),
    );

    const detail = await publicDetail();
    expect(detail.hasOptions).toBe(true);
    expect(detail.options.map((o) => o.id)).toContain(option.id);
  });

  it('remplace une option : met à jour, ajoute et retire des choix', async () => {
    const option = await createOption();
    const byLabel = (label: string) =>
      option.choices.find((choice) => choice.label === label)!;
    const ketchup = byLabel('Ketchup');
    const truffle = byLabel('Sauce truffe');

    const response = await request(server())
      .put(`${optionsUrl}/${option.id}`)
      .set('Authorization', ownerToken)
      .send({
        label: 'Sauces maison',
        description: null,
        minSelections: 0,
        maxSelections: 3,
        choices: [
          { id: ketchup.id, label: 'Ketchup bio', isAvailable: false },
          { id: truffle.id, label: 'Sauce truffe', priceDeltaCents: 150 },
          { label: 'Samouraï', priceDeltaCents: 50 },
        ],
      })
      .expect(200);
    const replaced = response.body as ProductOptionResponseDto;

    expect(replaced).toMatchObject({
      id: option.id,
      label: 'Sauces maison',
      description: null,
      minSelections: 0,
      maxSelections: 3,
    });
    expect(replaced.choices).toHaveLength(3);
    expect(replaced.choices).toContainEqual({
      id: ketchup.id,
      label: 'Ketchup bio',
      priceDeltaCents: 0,
      isAvailable: false,
    });
    expect(replaced.choices).toContainEqual({
      id: truffle.id,
      label: 'Sauce truffe',
      priceDeltaCents: 150,
      isAvailable: true,
    });
    expect(replaced.choices.map((c) => c.label)).toContain('Samouraï');
    expect(replaced.choices.map((c) => c.label)).not.toContain('Mayonnaise');
  });

  it('supprime une option et ses choix', async () => {
    const option = await createOption();

    await request(server())
      .delete(`${optionsUrl}/${option.id}`)
      .set('Authorization', ownerToken)
      .expect(204);

    expect((await publicDetail()).options.map((o) => o.id)).not.toContain(
      option.id,
    );
    await request(server())
      .put(`${optionsUrl}/${option.id}`)
      .set('Authorization', ownerToken)
      .send(sauces)
      .expect(404);
  });

  it.each([
    ['sans choix', { ...sauces, choices: [] }],
    ['minimum > maximum', { ...sauces, minSelections: 3, maxSelections: 2 }],
    [
      'minimum > nombre de choix',
      { ...sauces, minSelections: 4, maxSelections: 5 },
    ],
    [
      'avec un id de choix à la création',
      {
        ...sauces,
        choices: [{ id: '01a181e3-0000-7000-8000-000000000001', label: 'X' }],
      },
    ],
  ])('refuse une création %s (400)', async (_case, body) => {
    await request(server())
      .post(optionsUrl)
      .set('Authorization', ownerToken)
      .send(body)
      .expect(400);
  });

  it('refuse un remplacement avec un id de choix inconnu ou en double (400)', async () => {
    const option = await createOption();
    const ketchup = option.choices.find(
      (choice) => choice.label === 'Ketchup',
    )!;

    for (const choices of [
      [{ id: '01a181e3-0000-7000-8000-000000000001', label: 'Inconnu' }],
      [
        { id: ketchup.id, label: 'Ketchup' },
        { id: ketchup.id, label: 'Ketchup bis' },
      ],
    ]) {
      await request(server())
        .put(`${optionsUrl}/${option.id}`)
        .set('Authorization', ownerToken)
        .send({ ...sauces, minSelections: 0, choices })
        .expect(400);
    }

    const unchanged = (await publicDetail()).options.find(
      (o) => o.id === option.id,
    );
    expect(unchanged?.choices).toHaveLength(3);
  });

  it('renvoie 404 pour une option d’un autre produit', async () => {
    const products = (
      await request(server())
        .get(`/v1/back-office/restaurants/${smash.id}/products`)
        .set('Authorization', ownerToken)
    ).body as ProductSummaryResponseDto[];
    const burger = products.find((p) => p.name === 'Le Classic Smash')!;
    const burgerDetail = (
      await request(server())
        .get(`/v1/back-office/restaurants/${smash.id}/products/${burger.id}`)
        .set('Authorization', ownerToken)
    ).body as ProductDetailResponseDto;

    await request(server())
      .delete(`${optionsUrl}/${burgerDetail.options[0].id}`)
      .set('Authorization', ownerToken)
      .expect(404);
  });

  it('renvoie 404 pour un produit d’un autre restaurant', async () => {
    const sakuraProducts = (
      await request(server())
        .get(`/v1/back-office/restaurants/${sakura.id}/products`)
        .set('Authorization', otherOwnerToken)
    ).body as ProductSummaryResponseDto[];

    await request(server())
      .post(
        `/v1/back-office/restaurants/${smash.id}/products/${sakuraProducts[0].id}/options`,
      )
      .set('Authorization', ownerToken)
      .send(sauces)
      .expect(404);
  });

  it('refuse un franchisé sur le restaurant d’un autre (403)', async () => {
    await request(server())
      .post(optionsUrl)
      .set('Authorization', otherOwnerToken)
      .send(sauces)
      .expect(403);
  });

  it('refuse une requête sans jeton (401)', async () => {
    await request(server()).post(optionsUrl).send(sauces).expect(401);
  });
});
