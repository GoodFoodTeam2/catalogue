import { INestApplication } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { UserRole } from '../src/auth/user-role.enum';
import { CityResponseDto } from '../src/geography/dto/city-response.dto';
import { CuisineTypeListItemResponseDto } from '../src/cuisine-types/dto/cuisine-type-list-response.dto';
import { ManagedRestaurantDetailResponseDto } from '../src/restaurants/dto/managed-restaurant-detail-response.dto';
import { bearer, signTestToken, useTestAuthKeys } from './utils/auth-tokens';
import { createTestApp } from './utils/create-test-app';

const ADMIN_ID = '01a181e3-0000-7000-8000-00000000ad01';
const OWNER_ID = '01a181e3-0000-7000-8000-00000000f001';
const OTHER_OWNER_ID = '01a181e3-0000-7000-8000-00000000f002';
const BASE = '/v1/back-office/restaurants';

describe('Gestion des restaurants en back-office (e2e)', () => {
  let app: INestApplication<App>;
  let cityId: string;
  let burgersId: string;
  let italianId: string;
  const createdIds: string[] = [];

  const admin = bearer(signTestToken({ sub: ADMIN_ID, role: UserRole.ADMIN }));
  const owner = bearer(
    signTestToken({ sub: OWNER_ID, role: UserRole.FRANCHISEE }),
  );
  const otherOwner = bearer(
    signTestToken({ sub: OTHER_OWNER_ID, role: UserRole.FRANCHISEE }),
  );
  const client = bearer(
    signTestToken({ sub: OWNER_ID, role: UserRole.CLIENT }),
  );

  const server = () => request(app.getHttpServer());

  const validBody = (suffix: string) => ({
    name: `Chez Test ${suffix}`,
    cityId,
    ownerUserId: OWNER_ID,
    description: 'Restaurant de test',
    phone: '+33561000000',
    email: 'contact@chez-test.example',
    addressLine1: '1 rue du Test',
    postalCode: '31000',
    latitude: 43.6045,
    longitude: 1.4442,
    priceRange: 2,
    deliveryFeeCents: 250,
    minimumOrderCents: 1500,
    preparationMinutes: 25,
    cuisineTypeIds: [burgersId],
    openingHours: [
      { dayOfWeek: 1, opensAt: '11:30', closesAt: '14:30' },
      { dayOfWeek: 1, opensAt: '18:30', closesAt: '22:30' },
    ],
  });

  const createRestaurant = async (
    suffix: string,
    overrides: Record<string, unknown> = {},
  ): Promise<ManagedRestaurantDetailResponseDto> => {
    const response = await server()
      .post(BASE)
      .set('Authorization', admin)
      .send({ ...validBody(suffix), ...overrides })
      .expect(201);
    const body = response.body as ManagedRestaurantDetailResponseDto;
    createdIds.push(body.id);
    return body;
  };

  beforeAll(async () => {
    useTestAuthKeys();
    app = await createTestApp();

    const cities = await server().get('/v1/cities').expect(200);
    cityId = (cities.body as CityResponseDto[]).find(
      (city) => city.name === 'Toulouse',
    )!.id;

    const types = await server().get('/v1/cuisine-types').expect(200);
    const cuisineTypes = types.body as CuisineTypeListItemResponseDto[];
    burgersId = cuisineTypes.find((type) => type.slug === 'burgers')!.id;
    italianId = cuisineTypes.find((type) => type.slug !== 'burgers')!.id;
  });

  afterAll(async () => {
    for (const id of createdIds) {
      await server().delete(`${BASE}/${id}`).set('Authorization', admin);
    }
    await app.close();
  });

  describe('référentiels publics', () => {
    it('liste les villes avec leur pays', async () => {
      const response = await server().get('/v1/cities').expect(200);

      expect(response.body).toContainEqual(
        expect.objectContaining({
          name: 'Toulouse',
          timezone: 'Europe/Paris',
          country: expect.objectContaining({ isoCode: 'FR' }) as unknown,
        }),
      );
    });

    it('liste les types de cuisine', async () => {
      const response = await server().get('/v1/cuisine-types').expect(200);

      expect(response.body).toContainEqual(
        expect.objectContaining({
          slug: 'burgers',
          name: expect.any(String) as unknown,
        }),
      );
    });
  });

  describe('POST /v1/back-office/restaurants', () => {
    it('crée un restaurant et déduit le slug du nom', async () => {
      const restaurant = await createRestaurant('Création');

      expect(restaurant).toMatchObject({
        slug: 'chez-test-creation',
        name: 'Chez Test Création',
        ownerUserId: OWNER_ID,
        isActive: true,
        cityId,
        cuisineTypeIds: [burgersId],
        priceRange: 2,
        address: { city: 'Toulouse', latitude: 43.6045 },
      });
      expect(restaurant.openingHours).toEqual([
        { dayOfWeek: 1, opensAt: '11:30', closesAt: '14:30' },
        { dayOfWeek: 1, opensAt: '18:30', closesAt: '22:30' },
      ]);

      await server().get('/v1/restaurants/chez-test-creation').expect(200);
    });

    it('accepte le minimum : champs obligatoires et slug explicite', async () => {
      const restaurant = await createRestaurant('Minimum', {
        slug: 'chez-test-minimum-explicite',
        ownerUserId: undefined,
        description: undefined,
        phone: undefined,
        email: undefined,
        deliveryFeeCents: undefined,
        minimumOrderCents: undefined,
        preparationMinutes: undefined,
        cuisineTypeIds: undefined,
        openingHours: undefined,
      });

      expect(restaurant).toMatchObject({
        slug: 'chez-test-minimum-explicite',
        ownerUserId: null,
        deliveryFeeCents: 0,
        preparationMinutes: 20,
        cuisineTypeIds: [],
        openingHours: [],
      });
    });

    it('renvoie 409 si le slug existe déjà', async () => {
      await createRestaurant('Doublon');

      await server()
        .post(BASE)
        .set('Authorization', admin)
        .send(validBody('Doublon'))
        .expect(409);
    });

    it.each([
      [
        'une ville inconnue',
        { cityId: '01a181e3-0000-7000-8000-000000000000' },
      ],
      [
        'un type de cuisine inconnu',
        { cuisineTypeIds: ['01a181e3-0000-7000-8000-000000000000'] },
      ],
      ['un téléphone invalide', { phone: '0561000000' }],
      ['une gamme de prix hors limites', { priceRange: 4 }],
      ['une latitude hors limites', { latitude: 91 }],
      ['une image qui n’est pas une URL', { logoUrl: 'logo.png' }],
      ['un champ inconnu', { rating: 5 }],
      [
        'un créneau qui finit avant son début',
        {
          openingHours: [{ dayOfWeek: 2, opensAt: '14:00', closesAt: '11:00' }],
        },
      ],
      [
        'des créneaux qui se chevauchent',
        {
          openingHours: [
            { dayOfWeek: 2, opensAt: '11:00', closesAt: '15:00' },
            { dayOfWeek: 2, opensAt: '14:00', closesAt: '18:00' },
          ],
        },
      ],
      [
        'un jour de semaine invalide',
        {
          openingHours: [{ dayOfWeek: 8, opensAt: '11:00', closesAt: '15:00' }],
        },
      ],
      ['un nom qui ne donne aucun slug', { name: '***' }],
    ])('renvoie 400 pour %s', (_label, overrides) => {
      return server()
        .post(BASE)
        .set('Authorization', admin)
        .send({ ...validBody('Invalide'), ...overrides })
        .expect(400);
    });

    it('renvoie 403 à un franchisé et à un client', async () => {
      await server()
        .post(BASE)
        .set('Authorization', owner)
        .send(validBody('Interdit'))
        .expect(403);
      await server()
        .post(BASE)
        .set('Authorization', client)
        .send(validBody('Interdit'))
        .expect(403);
    });

    it('renvoie 401 sans jeton', () => {
      return server().post(BASE).send(validBody('Anonyme')).expect(401);
    });
  });

  describe('GET /v1/back-office/restaurants/:restaurantId', () => {
    it('renvoie la fiche de gestion au propriétaire, restaurant inactif compris', async () => {
      const restaurant = await createRestaurant('Fiche', { isActive: false });

      const response = await server()
        .get(`${BASE}/${restaurant.id}`)
        .set('Authorization', owner)
        .expect(200);

      expect(response.body).toMatchObject({
        id: restaurant.id,
        ownerUserId: OWNER_ID,
        isActive: false,
        cityId,
      });
      await server().get(`/v1/restaurants/${restaurant.slug}`).expect(404);
    });

    it('renvoie 403 à un autre franchisé et 404 pour un restaurant inconnu', async () => {
      const restaurant = await createRestaurant('Privé');

      await server()
        .get(`${BASE}/${restaurant.id}`)
        .set('Authorization', otherOwner)
        .expect(403);
      await server()
        .get(`${BASE}/01a181e3-0000-7000-8000-000000000000`)
        .set('Authorization', admin)
        .expect(404);
      await server()
        .get(`${BASE}/pas-un-uuid`)
        .set('Authorization', admin)
        .expect(400);
    });
  });

  describe('PATCH /v1/back-office/restaurants/:restaurantId', () => {
    it('laisse le franchisé propriétaire modifier son restaurant', async () => {
      const restaurant = await createRestaurant('Modification');

      const response = await server()
        .patch(`${BASE}/${restaurant.id}`)
        .set('Authorization', owner)
        .send({
          name: 'Chez Test Rebaptisé',
          description: null,
          deliveryFeeCents: 0,
          cuisineTypeIds: [italianId],
          openingHours: [{ dayOfWeek: 5, opensAt: '12:00', closesAt: '23:00' }],
        })
        .expect(200);

      expect(response.body).toMatchObject({
        id: restaurant.id,
        slug: restaurant.slug,
        name: 'Chez Test Rebaptisé',
        description: null,
        deliveryFeeCents: 0,
        minimumOrderCents: 1500,
        cuisineTypeIds: [italianId],
        openingHours: [{ dayOfWeek: 5, opensAt: '12:00', closesAt: '23:00' }],
      });
    });

    it('laisse intactes les listes non envoyées', async () => {
      const restaurant = await createRestaurant('Partiel');

      const response = await server()
        .patch(`${BASE}/${restaurant.id}`)
        .set('Authorization', owner)
        .send({ preparationMinutes: 40 })
        .expect(200);
      const body = response.body as ManagedRestaurantDetailResponseDto;

      expect(body.preparationMinutes).toBe(40);
      expect(body.cuisineTypeIds).toEqual([burgersId]);
      expect(body.openingHours).toHaveLength(2);
    });

    it('vide les listes envoyées vides', async () => {
      const restaurant = await createRestaurant('Vidage');

      const response = await server()
        .patch(`${BASE}/${restaurant.id}`)
        .set('Authorization', owner)
        .send({ cuisineTypeIds: [], openingHours: [] })
        .expect(200);
      const body = response.body as ManagedRestaurantDetailResponseDto;

      expect(body.cuisineTypeIds).toEqual([]);
      expect(body.openingHours).toEqual([]);
    });

    it('réserve slug, propriétaire et statut à un administrateur', async () => {
      const restaurant = await createRestaurant('Réservé');

      for (const body of [
        { slug: 'autre-slug' },
        { ownerUserId: OTHER_OWNER_ID },
        { isActive: false },
      ]) {
        await server()
          .patch(`${BASE}/${restaurant.id}`)
          .set('Authorization', owner)
          .send(body)
          .expect(403);
      }

      const response = await server()
        .patch(`${BASE}/${restaurant.id}`)
        .set('Authorization', admin)
        .send({ ownerUserId: OTHER_OWNER_ID, isActive: false })
        .expect(200);

      expect(response.body).toMatchObject({
        ownerUserId: OTHER_OWNER_ID,
        isActive: false,
      });
      await server().get(`/v1/restaurants/${restaurant.slug}`).expect(404);
      await server()
        .patch(`${BASE}/${restaurant.id}`)
        .set('Authorization', owner)
        .send({ name: 'Plus à moi' })
        .expect(403);
    });

    it('renvoie 409 si le nouveau slug existe déjà', async () => {
      const first = await createRestaurant('Premier');
      const second = await createRestaurant('Second');

      await server()
        .patch(`${BASE}/${second.id}`)
        .set('Authorization', admin)
        .send({ slug: first.slug })
        .expect(409);
    });

    it('renvoie 403 à un autre franchisé, 403 à un client, 401 sans jeton', async () => {
      const restaurant = await createRestaurant('Intrus');

      await server()
        .patch(`${BASE}/${restaurant.id}`)
        .set('Authorization', otherOwner)
        .send({ name: 'Piraté' })
        .expect(403);
      await server()
        .patch(`${BASE}/${restaurant.id}`)
        .set('Authorization', client)
        .send({ name: 'Piraté' })
        .expect(403);
      await server()
        .patch(`${BASE}/${restaurant.id}`)
        .send({ name: 'Piraté' })
        .expect(401);
    });

    it.each([
      ['un nom nul', { name: null }],
      ['une ville nulle', { cityId: null }],
      [
        'une ville inconnue',
        { cityId: '01a181e3-0000-7000-8000-000000000000' },
      ],
      ['une liste de types de cuisine nulle', { cuisineTypeIds: null }],
      ['des types de cuisine en double', { cuisineTypeIds: ['a', 'a'] }],
      [
        'des créneaux qui se chevauchent',
        {
          openingHours: [
            { dayOfWeek: 3, opensAt: '11:00', closesAt: '15:00' },
            { dayOfWeek: 3, opensAt: '11:00', closesAt: '16:00' },
          ],
        },
      ],
    ])('renvoie 400 pour %s', async (_label, body) => {
      const restaurant = await createRestaurant(`Refus ${randomUUID()}`);

      await server()
        .patch(`${BASE}/${restaurant.id}`)
        .set('Authorization', owner)
        .send(body)
        .expect(400);
    });
  });

  describe('DELETE /v1/back-office/restaurants/:restaurantId', () => {
    it('supprime le restaurant avec sa carte, ses fournisseurs et ses ingrédients', async () => {
      const restaurant = await createRestaurant('Suppression');
      const path = `${BASE}/${restaurant.id}`;

      const category = await server()
        .post(`${path}/categories`)
        .set('Authorization', owner)
        .send({ name: 'Plats' })
        .expect(201);
      const product = await server()
        .post(`${path}/products`)
        .set('Authorization', owner)
        .send({
          categoryId: (category.body as { id: string }).id,
          name: 'Burger maison',
          priceCents: 990,
        })
        .expect(201);
      const supplier = await server()
        .post(`${path}/suppliers`)
        .set('Authorization', owner)
        .send({ name: 'Ferme du Test' })
        .expect(201);
      const ingredient = await server()
        .post(
          `${path}/suppliers/${(supplier.body as { id: string }).id}/ingredients`,
        )
        .set('Authorization', owner)
        .send({ name: 'Steak', stockQuantity: 10 })
        .expect(201);
      await server()
        .put(
          `${path}/products/${(product.body as { id: string }).id}/ingredients`,
        )
        .set('Authorization', owner)
        .send({ ingredientIds: [(ingredient.body as { id: string }).id] })
        .expect(200);

      await server().delete(path).set('Authorization', admin).expect(204);

      await server().get(path).set('Authorization', admin).expect(404);
      await server().get(`/v1/restaurants/${restaurant.slug}`).expect(404);
    });

    it('renvoie 403 à un franchisé, même propriétaire', async () => {
      const restaurant = await createRestaurant('Protégé');

      await server()
        .delete(`${BASE}/${restaurant.id}`)
        .set('Authorization', owner)
        .expect(403);
      await server()
        .get(`${BASE}/${restaurant.id}`)
        .set('Authorization', admin)
        .expect(200);
    });

    it('renvoie 404 pour un restaurant inconnu et 401 sans jeton', async () => {
      await server()
        .delete(`${BASE}/01a181e3-0000-7000-8000-000000000000`)
        .set('Authorization', admin)
        .expect(404);
      await server()
        .delete(`${BASE}/01a181e3-0000-7000-8000-000000000000`)
        .expect(401);
    });
  });
});
