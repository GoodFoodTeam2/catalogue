import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { UserRole } from '../src/auth/user-role.enum';
import { SEED_RESTAURANTS } from '../src/database/seeds/data/restaurants';
import { ManagedRestaurantPageResponseDto } from '../src/restaurants/dto/managed-restaurant-page-response.dto';
import { bearer, signTestToken, useTestAuthKeys } from './utils/auth-tokens';
import { createTestApp } from './utils/create-test-app';

const smashCapitole = SEED_RESTAURANTS.find(
  (restaurant) => restaurant.slug === 'smash-capitole',
)!;
const ADMIN_ID = '01a181e3-0000-7000-8000-00000000ad01';

describe('GET /v1/back-office/restaurants (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    useTestAuthKeys();
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  const getManaged = (authorization?: string, query = '') => {
    const call = request(app.getHttpServer()).get(
      `/v1/back-office/restaurants${query}`,
    );
    return authorization ? call.set('Authorization', authorization) : call;
  };

  it('renvoie uniquement son restaurant à un franchisé', async () => {
    const token = signTestToken({
      sub: smashCapitole.ownerUserId,
      role: UserRole.FRANCHISEE,
    });

    const response = await getManaged(bearer(token)).expect(200);

    expect(response.body).toEqual<ManagedRestaurantPageResponseDto>({
      total: 1,
      page: 1,
      limit: 20,
      items: [
        {
          id: smashCapitole.id,
          slug: 'smash-capitole',
          name: 'Smash Capitole',
          city: 'Toulouse',
          isActive: true,
        },
      ],
    });
  });

  it('renvoie à un administrateur les restaurants du réseau, paginés par nom', async () => {
    const admin = bearer(
      signTestToken({ sub: ADMIN_ID, role: UserRole.ADMIN }),
    );

    const full = (await getManaged(admin, '?limit=100').expect(200))
      .body as ManagedRestaurantPageResponseDto;
    expect(full.total).toBeGreaterThanOrEqual(SEED_RESTAURANTS.length);
    expect(full.items).toHaveLength(full.total);
    const names = full.items.map((restaurant) => restaurant.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en')));

    const first = (await getManaged(admin, '?limit=4&page=1').expect(200))
      .body as ManagedRestaurantPageResponseDto;
    const second = (await getManaged(admin, '?limit=4&page=2').expect(200))
      .body as ManagedRestaurantPageResponseDto;
    expect(first).toMatchObject({ total: full.total, page: 1, limit: 4 });
    expect([...first.items, ...second.items]).toEqual(full.items.slice(0, 8));
  });

  it('pagine par 20 par défaut et renvoie une page vide au-delà de la dernière', async () => {
    const admin = bearer(
      signTestToken({ sub: ADMIN_ID, role: UserRole.ADMIN }),
    );

    const byDefault = (await getManaged(admin).expect(200))
      .body as ManagedRestaurantPageResponseDto;
    expect(byDefault).toMatchObject({ page: 1, limit: 20 });

    const beyond = (await getManaged(admin, '?page=500').expect(200))
      .body as ManagedRestaurantPageResponseDto;
    expect(beyond.items).toEqual([]);
    expect(beyond.total).toBe(byDefault.total);
  });

  it.each(['?page=0', '?limit=101', '?limit=abc', '?search=x'])(
    'renvoie 400 pour %s',
    (query) => {
      const admin = bearer(
        signTestToken({ sub: ADMIN_ID, role: UserRole.ADMIN }),
      );

      return getManaged(admin, query).expect(400);
    },
  );

  it('renvoie 401 sans jeton', () => {
    return getManaged().expect(401);
  });

  it('renvoie 401 avec un schéma autre que Bearer', () => {
    return getManaged('Basic dXNlcjpwYXNz').expect(401);
  });

  it('renvoie 401 pour un jeton signé avec une autre clé', () => {
    const token = signTestToken(
      { sub: ADMIN_ID, role: UserRole.ADMIN },
      'une-autre-cle-de-signature-de-32-caracteres',
    );

    return getManaged(bearer(token)).expect(401);
  });

  it('renvoie 401 pour un jeton expiré', () => {
    const token = signTestToken({
      sub: ADMIN_ID,
      role: UserRole.ADMIN,
      exp: Math.floor(Date.now() / 1000) - 60,
    });

    return getManaged(bearer(token)).expect(401);
  });

  it('renvoie 403 pour un client', () => {
    const token = signTestToken({ sub: ADMIN_ID, role: UserRole.CLIENT });

    return getManaged(bearer(token)).expect(403);
  });

  it('laisse les routes publiques accessibles sans jeton', () => {
    return request(app.getHttpServer())
      .get('/v1/restaurants/smash-capitole')
      .expect(200);
  });
});
