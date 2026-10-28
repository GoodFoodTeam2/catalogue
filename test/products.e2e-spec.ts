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
    query = '',
  ): Promise<ProductSummaryResponseDto[]> {
    const response = await request(app.getHttpServer())
      .get(`/v1/restaurants/${idOrSlug}/products${query}`)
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

  describe('recherche par nom', () => {
    const names = (products: ProductSummaryResponseDto[]) =>
      products.map((product) => product.name).sort();

    it('cherche dans le nom sans tenir compte des accents ni de la casse', async () => {
      const products = await getProducts(
        'l-estaminet-du-vieux-lille',
        '?search=CREME%20brulee',
      );

      expect(names(products)).toEqual(['Crème brûlée à la chicorée']);
    });

    it.each([
      ['trattoria-graslin', 'tiramissu', 'Tiramisu'],
      ['trattoria-graslin', 'margarita', 'Margherita'],
      ['brasserie-flagey', 'carbonade', 'Carbonnade flamande'],
    ])(
      'tolère les fautes de frappe (%s : « %s » → %s)',
      async (restaurant, search, expected) => {
        const products = await getProducts(restaurant, `?search=${search}`);

        expect(names(products)).toContain(expected);
      },
    );

    it('n’applique pas la tolérance aux recherches très courtes', async () => {
      // « bao » ressemble vaguement à d'autres noms : en dessous de 4 caractères,
      // seule la correspondance exacte compte
      const products = await getProducts('trattoria-graslin', '?search=bao');

      expect(products).toEqual([]);
    });

    it('ne remonte pas de produits sans rapport', async () => {
      // « cola » ressemble un peu à « Granola maison » (similarité 0,40, sous le seuil)
      const products = await getProducts(
        'green-kitchen-kirchberg',
        '?search=cola',
      );

      expect(names(products)).toEqual(['Cola']);
    });

    it('ne cherche pas dans la description', async () => {
      // « coleslaw » n'apparaît que dans la description du Crispy Chicken
      const products = await getProducts('smash-capitole', '?search=coleslaw');

      expect(products).toEqual([]);
    });

    it('renvoie une liste vide si rien ne correspond', async () => {
      const products = await getProducts('smash-capitole', '?search=sushi');

      expect(products).toEqual([]);
    });

    it('traite % et _ comme du texte, pas comme des jokers', async () => {
      const products = await getProducts('smash-capitole', '?search=%25%25');

      expect(products).toEqual([]);
    });

    it('renvoie 400 pour une recherche trop courte', () => {
      return request(app.getHttpServer())
        .get('/v1/restaurants/smash-capitole/products?search=a')
        .expect(400);
    });

    it.each(['vegetarian=true', 'excludeAllergens=gluten', 'sort=price'])(
      'refuse les paramètres autres que search (%s)',
      (parameter) => {
        return request(app.getHttpServer())
          .get(`/v1/restaurants/smash-capitole/products?${parameter}`)
          .expect(400);
      },
    );
  });
});
