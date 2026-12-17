import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { RestaurantPageResponseDto } from '../src/restaurants/dto/restaurant-page-response.dto';
import { RestaurantSummaryResponseDto } from '../src/restaurants/dto/restaurant-summary-response.dto';
import { createTestApp } from './utils/create-test-app';

describe('GET /v1/restaurants (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  const getPage = async (query = ''): Promise<RestaurantPageResponseDto> => {
    const response = await request(app.getHttpServer())
      .get(`/v1/restaurants${query}`)
      .expect(200);
    return response.body as RestaurantPageResponseDto;
  };

  const search = async (query = ''): Promise<RestaurantSummaryResponseDto[]> =>
    (await getPage(query)).items;

  const slugs = (restaurants: RestaurantSummaryResponseDto[]) =>
    restaurants.map((restaurant) => restaurant.slug);

  it('liste les restaurants actifs triés par nom, avec le total', async () => {
    const page = await getPage('?limit=100');

    expect(page.total).toBeGreaterThanOrEqual(10);
    expect(page.items).toHaveLength(page.total);
    expect(page).toMatchObject({ page: 1, limit: 100 });
    const names = page.items.map((restaurant) => restaurant.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en')));
  });

  it('pagine par 20 par défaut', async () => {
    const page = await getPage();

    expect(page).toMatchObject({ page: 1, limit: 20 });
    expect(page.items.length).toBeLessThanOrEqual(20);
  });

  it('découpe la liste en pages sans doublon ni oubli', async () => {
    const all = slugs(await search('?limit=100'));
    const first = await getPage('?limit=4&page=1');
    const second = await getPage('?limit=4&page=2');
    const third = await getPage('?limit=4&page=3');

    expect(first.total).toBe(all.length);
    expect(second.total).toBe(all.length);
    expect(first.items).toHaveLength(4);
    expect([
      ...slugs(first.items),
      ...slugs(second.items),
      ...slugs(third.items),
    ]).toEqual(all.slice(0, 12));
  });

  it('renvoie une page vide au-delà de la dernière, avec le total', async () => {
    const page = await getPage('?limit=10&page=500');

    expect(page.items).toEqual([]);
    expect(page.total).toBeGreaterThanOrEqual(10);
  });

  it('compte le total de la recherche, pas du réseau', async () => {
    const page = await getPage('?search=smash&limit=1');

    expect(page.total).toBe(1);
    expect(page.items).toHaveLength(1);
  });

  describe('tri par distance', () => {
    const TOULOUSE = '?latitude=43.6045&longitude=1.4442';
    const PARIS = '?latitude=48.8566&longitude=2.3522';

    it('place le restaurant le plus proche en premier, avec sa distance', async () => {
      const toulouse = await search(`${TOULOUSE}&limit=100`);
      const paris = await search(`${PARIS}&limit=100`);

      expect(toulouse[0].slug).toBe('smash-capitole');
      expect(toulouse[0].distanceKm).toBeLessThan(5);
      expect(paris[0].slug).toBe('le-comptoir-d-oberkampf');
      const distances = toulouse.map((restaurant) => restaurant.distanceKm!);
      expect(distances).toEqual([...distances].sort((a, b) => a - b));
      expect(distances[distances.length - 1]).toBeGreaterThan(500);
    });

    it('pagine dans l’ordre des distances', async () => {
      const all = slugs(await search(`${TOULOUSE}&limit=100`));
      const second = await search(`${TOULOUSE}&limit=3&page=2`);

      expect(slugs(second)).toEqual(all.slice(3, 6));
    });

    it('se combine avec la recherche', async () => {
      const found = await search(`${PARIS}&search=vongole`);

      expect(slugs(found)).toEqual(['trattoria-graslin']);
      expect(found[0].distanceKm).toBeGreaterThan(300);
    });

    it('ne renvoie pas de distance sans position', async () => {
      const [first] = await search();

      expect(first.distanceKm).toBeNull();
    });
  });

  it('renvoie le résumé nécessaire à la liste, sans données internes', async () => {
    const restaurants = await search('?search=smash');

    expect(restaurants).toHaveLength(1);
    expect(restaurants[0]).toMatchObject({
      slug: 'smash-capitole',
      name: 'Smash Capitole',
      address: { city: 'Toulouse', countryIsoCode: 'FR' },
      priceRange: 1,
    });
    expect(restaurants[0].cuisineTypes.map((type) => type.slug)).toEqual([
      'burgers',
      'street-food',
    ]);
    expect(restaurants[0]).not.toHaveProperty('ownerUserId');
    expect(restaurants[0]).not.toHaveProperty('openingHours');
  });

  it('cherche dans le nom du restaurant sans tenir compte des accents ni de la casse', async () => {
    expect(slugs(await search('?search=LIEGE'))).toEqual(['sakura-liege']);
  });

  it('cherche dans le nom des produits', async () => {
    expect(slugs(await search('?search=vongole'))).toEqual([
      'trattoria-graslin',
    ]);
  });

  it('tolère une faute de frappe dans le nom d’un produit', async () => {
    expect(slugs(await search('?search=vongolle'))).toEqual([
      'trattoria-graslin',
    ]);
  });

  it('ne renvoie un restaurant qu’une fois même si plusieurs produits correspondent', async () => {
    const found = slugs(await search('?search=burger'));

    expect(new Set(found).size).toBe(found.length);
  });

  it('renvoie une liste vide quand rien ne correspond', async () => {
    expect(await search('?search=zzzzzz')).toEqual([]);
  });

  it.each([
    '?search=a',
    '?search=',
    '?inconnu=1',
    '?page=0',
    '?page=abc',
    '?limit=0',
    '?limit=101',
    '?latitude=43.6',
    '?longitude=1.4',
    '?latitude=abc&longitude=1.4',
    '?latitude=91&longitude=1.4',
    '?latitude=43.6&longitude=181',
  ])('renvoie 400 pour %s', (query) => {
    return request(app.getHttpServer())
      .get(`/v1/restaurants${query}`)
      .expect(400);
  });

  it('laisse la fiche d’un restaurant accessible par son slug', () => {
    return request(app.getHttpServer())
      .get('/v1/restaurants/smash-capitole')
      .expect(200);
  });
});
