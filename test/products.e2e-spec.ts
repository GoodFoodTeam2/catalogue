import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { ProductSummaryResponseDto } from '../src/products/dto/product-summary-response.dto';
import { createTestApp } from './utils/create-test-app';

describe('GET /v1/restaurants/:idOrSlug/products (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  async function getProducts(
    idOrSlug: string,
  ): Promise<ProductSummaryResponseDto[]> {
    const response = await request(app.getHttpServer())
      .get(`/v1/restaurants/${idOrSlug}/products`)
      .expect(200);
    return response.body as ProductSummaryResponseDto[];
  }

  it('renvoie tous les produits du restaurant, chacun avec sa catégorie', async () => {
    const products = await getProducts('smash-capitole');

    expect(products).toHaveLength(11);
    expect(new Set(products.map((product) => product.category.name))).toEqual(
      new Set(['Smash burgers', 'À côté', 'Desserts', 'Boissons']),
    );
  });

  it('expose prix, description, disponibilité, allergènes et options', async () => {
    const products = await getProducts('smash-capitole');
    const burger = products.find(
      (product) => product.name === 'Le Classic Smash',
    );

    expect(burger).toMatchObject({
      priceCents: 1190,
      description: 'Double steak, cheddar, oignons, pickles, sauce smash',
      isAvailable: true,
      isVegetarian: false,
      hasOptions: true,
      category: { name: 'Smash burgers' },
    });
    expect(burger?.allergens.map((allergen) => allergen.code)).toEqual(
      expect.arrayContaining(['gluten', 'milk']),
    );
  });

  it('garde les produits en rupture, marqués indisponibles', async () => {
    const products = await getProducts('trattoria-graslin');

    expect(products).toContainEqual(
      expect.objectContaining({
        name: 'Linguine alle vongole',
        isAvailable: false,
      }),
    );
  });

  it('ne renvoie que les produits du restaurant demandé', async () => {
    const products = await getProducts('sakura-liege');

    expect(products.map((product) => product.name)).not.toContain(
      'Le Classic Smash',
    );
  });

  it('renvoie 404 pour un restaurant inconnu', () => {
    return request(app.getHttpServer())
      .get('/v1/restaurants/restaurant-inexistant/products')
      .expect(404);
  });
});
