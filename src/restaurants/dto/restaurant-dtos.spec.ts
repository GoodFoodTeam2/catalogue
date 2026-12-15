import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateRestaurantDto } from './create-restaurant.dto';
import { FindRestaurantsQueryDto } from './find-restaurants-query.dto';
import { UpdateRestaurantDto } from './update-restaurant.dto';

async function invalidProperties<T extends object>(
  dtoClass: new () => T,
  body: Record<string, unknown>,
): Promise<string[]> {
  const errors = await validate(plainToInstance(dtoClass, body), {
    whitelist: true,
    forbidNonWhitelisted: true,
  });
  return errors.map((error) => error.property);
}

const UUID = '01a181e3-0000-7000-8000-000000000001';

const validCreate = {
  name: 'Chez Test',
  cityId: UUID,
  addressLine1: '1 rue du Test',
  postalCode: '31000',
  latitude: 43.6,
  longitude: 1.44,
  priceRange: 2,
};

describe('CreateRestaurantDto', () => {
  it('accepte les champs obligatoires seuls', async () => {
    expect(await invalidProperties(CreateRestaurantDto, validCreate)).toEqual(
      [],
    );
  });

  it('accepte tous les champs facultatifs', async () => {
    expect(
      await invalidProperties(CreateRestaurantDto, {
        ...validCreate,
        slug: 'chez-test',
        ownerUserId: UUID,
        description: 'Une description',
        phone: '+33561000000',
        email: 'contact@chez-test.example',
        addressLine2: 'Bâtiment B',
        logoUrl: 'https://cdn.example/logo.png',
        coverImageUrl: 'http://cdn.example/cover.jpg',
        deliveryFeeCents: 0,
        minimumOrderCents: 1500,
        preparationMinutes: 30,
        isActive: false,
        cuisineTypeIds: [UUID],
        openingHours: [{ dayOfWeek: 7, opensAt: '09:00', closesAt: '23:59' }],
      }),
    ).toEqual([]);
  });

  it.each([
    [{ name: undefined }, 'name'],
    [{ name: '   ' }, 'name'],
    [{ name: 'a'.repeat(121) }, 'name'],
    [{ slug: 'Slug Invalide' }, 'slug'],
    [{ cityId: 'paris' }, 'cityId'],
    [{ cityId: undefined }, 'cityId'],
    [{ phone: '0561000000' }, 'phone'],
    [{ email: 'pas-un-email' }, 'email'],
    [{ postalCode: undefined }, 'postalCode'],
    [{ latitude: 90.5 }, 'latitude'],
    [{ longitude: -181 }, 'longitude'],
    [{ latitude: 43.1234567 }, 'latitude'],
    [{ priceRange: 0 }, 'priceRange'],
    [{ priceRange: 2.5 }, 'priceRange'],
    [{ deliveryFeeCents: -1 }, 'deliveryFeeCents'],
    [{ preparationMinutes: 0 }, 'preparationMinutes'],
    [{ preparationMinutes: 241 }, 'preparationMinutes'],
    [{ logoUrl: 'logo.png' }, 'logoUrl'],
    [{ isActive: 'oui' }, 'isActive'],
    [{ cuisineTypeIds: [UUID, UUID] }, 'cuisineTypeIds'],
    [{ cuisineTypeIds: ['burgers'] }, 'cuisineTypeIds'],
    [
      { openingHours: [{ dayOfWeek: 0, opensAt: '09:00', closesAt: '10:00' }] },
      'openingHours',
    ],
    [
      { openingHours: [{ dayOfWeek: 1, opensAt: '9h', closesAt: '10:00' }] },
      'openingHours',
    ],
    [
      { openingHours: [{ dayOfWeek: 1, opensAt: '09:00', closesAt: '24:00' }] },
      'openingHours',
    ],
    [{ rating: 5 }, 'rating'],
  ])('refuse %j', async (override, property) => {
    expect(
      await invalidProperties(CreateRestaurantDto, {
        ...validCreate,
        ...override,
      }),
    ).toEqual([property]);
  });
});

describe('UpdateRestaurantDto', () => {
  it.each([
    [{}],
    [{ name: 'Nouveau nom' }],
    [{ description: null, phone: null, email: null, logoUrl: null }],
    [{ ownerUserId: null, addressLine2: null }],
    [{ cuisineTypeIds: [], openingHours: [] }],
    [{ isActive: false }],
  ])('accepte %j', async (body) => {
    expect(await invalidProperties(UpdateRestaurantDto, body)).toEqual([]);
  });

  it.each([
    [{ name: null }, 'name'],
    [{ name: '' }, 'name'],
    [{ cityId: null }, 'cityId'],
    [{ addressLine1: null }, 'addressLine1'],
    [{ latitude: null }, 'latitude'],
    [{ priceRange: null }, 'priceRange'],
    [{ priceRange: 4 }, 'priceRange'],
    [{ isActive: null }, 'isActive'],
    [{ cuisineTypeIds: null }, 'cuisineTypeIds'],
    [{ openingHours: null }, 'openingHours'],
    [{ phone: 'abc' }, 'phone'],
    [{ id: UUID }, 'id'],
  ])('refuse %j', async (body, property) => {
    expect(await invalidProperties(UpdateRestaurantDto, body)).toEqual([
      property,
    ]);
  });
});

describe('FindRestaurantsQueryDto', () => {
  it.each([
    [{}],
    [{ search: 'spaghetti' }],
    [{ search: '  pizza  ' }],
    [{ page: '2', limit: '100' }],
    [{ latitude: '43.6045', longitude: '1.4442' }],
    [{ latitude: '-90', longitude: '-180', search: 'pizza', page: '1' }],
  ])('accepte %j', async (query) => {
    expect(await invalidProperties(FindRestaurantsQueryDto, query)).toEqual([]);
  });

  it.each([
    [{ search: 'a' }, 'search'],
    [{ search: 'x'.repeat(101) }, 'search'],
    [{ ville: 'Toulouse' }, 'ville'],
    [{ page: '0' }, 'page'],
    [{ page: '1.5' }, 'page'],
    [{ page: 'abc' }, 'page'],
    [{ limit: '0' }, 'limit'],
    [{ limit: '101' }, 'limit'],
    [{ latitude: '43.6' }, 'longitude'],
    [{ longitude: '1.4' }, 'latitude'],
    [{ latitude: '91', longitude: '1.4' }, 'latitude'],
    [{ latitude: '43.6', longitude: '-181' }, 'longitude'],
    [{ latitude: 'abc', longitude: '1.4' }, 'latitude'],
  ])('refuse %j', async (query, property) => {
    expect(await invalidProperties(FindRestaurantsQueryDto, query)).toEqual([
      property,
    ]);
  });
});
