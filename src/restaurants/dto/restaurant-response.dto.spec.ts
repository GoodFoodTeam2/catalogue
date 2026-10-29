import { CuisineType } from '../../cuisine-types/entities/cuisine-type.entity';
import { City } from '../../geography/entities/city.entity';
import { Country } from '../../geography/entities/country.entity';
import { OpeningHour } from '../entities/opening-hour.entity';
import { Restaurant } from '../entities/restaurant.entity';
import { RestaurantResponseDto } from './restaurant-response.dto';

function buildRestaurant(): Restaurant {
  const country = Object.assign(new Country(), {
    isoCode: 'FR',
    name: 'France',
    currencyCode: 'EUR',
  });
  const city = Object.assign(new City(), {
    name: 'Paris',
    timezone: 'Europe/Paris',
    country,
  });

  return Object.assign(new Restaurant(), {
    id: '01a181e3-dd30-7db8-8a61-f34334033828',
    ownerUserId: '01a181e3-dd3a-7c71-baf9-9da362906a43',
    slug: 'le-comptoir',
    name: 'Le Comptoir',
    description: 'Bistrot',
    phone: '+33199001201',
    email: 'contact@le-comptoir.example',
    addressLine1: '112 rue Oberkampf',
    addressLine2: null,
    postalCode: '75011',
    latitude: 48.8659,
    longitude: 2.3788,
    logoUrl: null,
    coverImageUrl: null,
    priceRange: 2,
    deliveryFeeCents: 299,
    minimumOrderCents: 1500,
    preparationMinutes: 25,
    city,
    cuisineTypes: [
      Object.assign(new CuisineType(), {
        slug: 'francaise',
        name: 'Française',
      }),
      Object.assign(new CuisineType(), { slug: 'bistrot', name: 'Bistrot' }),
    ],
    openingHours: [
      Object.assign(new OpeningHour(), {
        dayOfWeek: 2,
        opensAt: '19:00:00',
        closesAt: '22:30:00',
      }),
      Object.assign(new OpeningHour(), {
        dayOfWeek: 1,
        opensAt: '12:00:00',
        closesAt: '14:30:00',
      }),
      Object.assign(new OpeningHour(), {
        dayOfWeek: 2,
        opensAt: '12:00:00',
        closesAt: '14:30:00',
      }),
    ],
  });
}

describe('RestaurantResponseDto.fromEntity', () => {
  it('regroupe l’adresse avec la ville et le pays', () => {
    const dto = RestaurantResponseDto.fromEntity(buildRestaurant());

    expect(dto.address).toEqual({
      line1: '112 rue Oberkampf',
      line2: null,
      postalCode: '75011',
      city: 'Paris',
      countryIsoCode: 'FR',
      country: 'France',
      latitude: 48.8659,
      longitude: 2.3788,
    });
    expect(dto.timezone).toBe('Europe/Paris');
    expect(dto.currencyCode).toBe('EUR');
  });

  it('trie les horaires par jour puis par heure, au format HH:MM', () => {
    const dto = RestaurantResponseDto.fromEntity(buildRestaurant());

    expect(dto.openingHours).toEqual([
      { dayOfWeek: 1, opensAt: '12:00', closesAt: '14:30' },
      { dayOfWeek: 2, opensAt: '12:00', closesAt: '14:30' },
      { dayOfWeek: 2, opensAt: '19:00', closesAt: '22:30' },
    ]);
  });

  it('trie les types de cuisine par nom', () => {
    const dto = RestaurantResponseDto.fromEntity(buildRestaurant());

    expect(dto.cuisineTypes.map((type) => type.slug)).toEqual([
      'bistrot',
      'francaise',
    ]);
  });

  it('n’expose pas le franchisé propriétaire', () => {
    const dto = RestaurantResponseDto.fromEntity(buildRestaurant());

    expect(dto).not.toHaveProperty('ownerUserId');
  });
});
