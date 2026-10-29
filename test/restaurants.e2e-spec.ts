import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { RestaurantResponseDto } from '../src/restaurants/dto/restaurant-response.dto';
import { createTestApp } from './utils/create-test-app';

// Restaurant du seed de développement
const SMASH_CAPITOLE_ID = '01a181e3-dd36-735f-8c45-f1c0669670fe';

describe('GET /v1/restaurants/:idOrSlug (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('renvoie la fiche d’un restaurant par son slug', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/restaurants/smash-capitole')
      .expect(200);
    const body = response.body as RestaurantResponseDto;

    expect(body).toMatchObject({
      id: SMASH_CAPITOLE_ID,
      name: 'Smash Capitole',
      address: { city: 'Toulouse', countryIsoCode: 'FR' },
      timezone: 'Europe/Paris',
      priceRange: 1,
    });
    expect(body.cuisineTypes.map((type) => type.slug)).toEqual([
      'burgers',
      'street-food',
    ]);
    expect(body.openingHours).toHaveLength(7);
    expect(body.openingHours[0]).toEqual({
      dayOfWeek: 1,
      opensAt: '11:00',
      closesAt: '23:00',
    });
    expect(body).not.toHaveProperty('ownerUserId');
  });

  it('renvoie la même fiche par son identifiant', async () => {
    const response = await request(app.getHttpServer())
      .get(`/v1/restaurants/${SMASH_CAPITOLE_ID}`)
      .expect(200);

    expect((response.body as RestaurantResponseDto).slug).toBe(
      'smash-capitole',
    );
  });

  it('renvoie 404 pour un restaurant inconnu', () => {
    return request(app.getHttpServer())
      .get('/v1/restaurants/restaurant-inexistant')
      .expect(404);
  });

  it('n’expose pas la route sans version', () => {
    return request(app.getHttpServer())
      .get('/restaurants/smash-capitole')
      .expect(404);
  });
});
