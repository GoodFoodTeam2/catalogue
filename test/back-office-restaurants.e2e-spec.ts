import { INestApplication } from '@nestjs/common';
import { generateKeyPairSync } from 'node:crypto';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { UserRole } from '../src/auth/user-role.enum';
import { SEED_RESTAURANTS } from '../src/database/seeds/data/restaurants';
import { ManagedRestaurantResponseDto } from '../src/restaurants/dto/managed-restaurant-response.dto';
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

  const getManaged = (authorization?: string) => {
    const call = request(app.getHttpServer()).get(
      '/v1/back-office/restaurants',
    );
    return authorization ? call.set('Authorization', authorization) : call;
  };

  it('renvoie uniquement son restaurant à un franchisé', async () => {
    const token = signTestToken({
      sub: smashCapitole.ownerUserId,
      role: UserRole.FRANCHISEE,
    });

    const response = await getManaged(bearer(token)).expect(200);

    expect(response.body).toEqual<ManagedRestaurantResponseDto[]>([
      {
        id: smashCapitole.id,
        slug: 'smash-capitole',
        name: 'Smash Capitole',
        city: 'Toulouse',
        isActive: true,
      },
    ]);
  });

  it('renvoie tous les restaurants à un administrateur', async () => {
    const token = signTestToken({ sub: ADMIN_ID, role: UserRole.ADMIN });

    const response = await getManaged(bearer(token)).expect(200);

    expect(response.body).toHaveLength(SEED_RESTAURANTS.length);
  });

  it('renvoie 401 sans jeton', () => {
    return getManaged().expect(401);
  });

  it('renvoie 401 avec un schéma autre que Bearer', () => {
    return getManaged('Basic dXNlcjpwYXNz').expect(401);
  });

  it('renvoie 401 pour un jeton signé avec une autre clé', () => {
    const otherKey = generateKeyPairSync('rsa', {
      modulusLength: 2048,
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
      publicKeyEncoding: { type: 'spki', format: 'pem' },
    }).privateKey;
    const token = signTestToken(
      { sub: ADMIN_ID, role: UserRole.ADMIN },
      otherKey,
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
