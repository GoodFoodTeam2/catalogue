import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { ProductDetailResponseDto } from '../src/products/dto/product-detail-response.dto';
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

  describe('GET /v1/restaurants/:idOrSlug/products/:productId', () => {
    async function findProductId(slug: string, name: string): Promise<string> {
      const products = await getProducts(slug);
      const product = products.find((candidate) => candidate.name === name);
      if (!product) throw new Error(`Produit absent du seed : ${name}`);
      return product.id;
    }

    async function getDetail(
      slug: string,
      productId: string,
    ): Promise<ProductDetailResponseDto> {
      const response = await request(app.getHttpServer())
        .get(`/v1/restaurants/${slug}/products/${productId}`)
        .expect(200);
      return response.body as ProductDetailResponseDto;
    }

    it('renvoie la fiche avec les options, leurs règles et leurs choix', async () => {
      const id = await findProductId('smash-capitole', 'Le Classic Smash');
      const detail = await getDetail('smash-capitole', id);

      expect(detail).toMatchObject({
        id,
        name: 'Le Classic Smash',
        priceCents: 1190,
        hasOptions: true,
        category: { name: 'Smash burgers' },
      });
      const options = new Map(
        detail.options.map((option) => [option.label, option]),
      );
      expect(options.get('Accompagnement')).toMatchObject({
        description: null,
        minSelections: 1,
        maxSelections: 1,
      });
      expect(options.get('Suppléments')).toMatchObject({
        description: 'Jusqu’à 3 suppléments',
        minSelections: 0,
        maxSelections: 3,
      });
      expect(options.get('Suppléments')?.choices).toContainEqual(
        expect.objectContaining({
          id: expect.any(String) as string,
          label: 'Bacon',
          priceDeltaCents: 150,
          isAvailable: true,
        }),
      );
    });

    it('signale les choix en rupture', async () => {
      const id = await findProductId('aloha-chartrons', 'Poké saumon');
      const detail = await getDetail('aloha-chartrons', id);
      const toppings = detail.options.find(
        (option) => option.label === 'Toppings supplémentaires',
      );

      expect(toppings?.choices).toContainEqual(
        expect.objectContaining({ label: 'Œuf mariné', isAvailable: false }),
      );
    });

    it('renvoie une liste d’options vide pour un produit sans option', async () => {
      const id = await findProductId('smash-capitole', 'Milkshake vanille');
      const detail = await getDetail('smash-capitole', id);

      expect(detail.options).toEqual([]);
      expect(detail.hasOptions).toBe(false);
    });

    it('renvoie 404 pour un produit d’un autre restaurant', async () => {
      const id = await findProductId('smash-capitole', 'Le Classic Smash');

      await request(app.getHttpServer())
        .get(`/v1/restaurants/sakura-liege/products/${id}`)
        .expect(404);
    });

    it('renvoie 404 pour un produit inexistant', () => {
      return request(app.getHttpServer())
        .get(
          '/v1/restaurants/smash-capitole/products/01a181e3-0000-7000-8000-000000000000',
        )
        .expect(404);
    });

    it('renvoie 400 pour un identifiant de produit invalide', () => {
      return request(app.getHttpServer())
        .get('/v1/restaurants/smash-capitole/products/burger')
        .expect(400);
    });
  });
});
