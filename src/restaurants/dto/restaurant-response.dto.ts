import { Restaurant } from '../entities/restaurant.entity';

export class CuisineTypeResponseDto {
  slug: string;
  name: string;
}

export class OpeningHourResponseDto {
  /** Jour ISO 8601 : 1 = lundi ... 7 = dimanche. */
  dayOfWeek: number;
  /** Heure locale HH:MM. */
  opensAt: string;
  closesAt: string;
}

export class AddressResponseDto {
  line1: string;
  line2: string | null;
  postalCode: string;
  city: string;
  countryIsoCode: string;
  country: string;
  latitude: number;
  longitude: number;
}

/**
 * Fiche publique d'un restaurant. N'expose pas les données internes
 * (franchisé propriétaire, dates techniques).
 */
export class RestaurantResponseDto {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  phone: string | null;
  email: string | null;
  address: AddressResponseDto;
  /** Fuseau IANA dans lequel les horaires sont exprimés. */
  timezone: string;
  currencyCode: string;
  logoUrl: string | null;
  coverImageUrl: string | null;
  /** 1 = €, 2 = €€, 3 = €€€. */
  priceRange: number;
  deliveryFeeCents: number;
  minimumOrderCents: number;
  preparationMinutes: number;
  cuisineTypes: CuisineTypeResponseDto[];
  openingHours: OpeningHourResponseDto[];

  /** Le restaurant doit être chargé avec city.country, cuisineTypes et openingHours. */
  static fromEntity(restaurant: Restaurant): RestaurantResponseDto {
    const { city } = restaurant;

    return {
      id: restaurant.id,
      slug: restaurant.slug,
      name: restaurant.name,
      description: restaurant.description,
      phone: restaurant.phone,
      email: restaurant.email,
      address: {
        line1: restaurant.addressLine1,
        line2: restaurant.addressLine2,
        postalCode: restaurant.postalCode,
        city: city.name,
        countryIsoCode: city.country.isoCode,
        country: city.country.name,
        latitude: restaurant.latitude,
        longitude: restaurant.longitude,
      },
      timezone: city.timezone,
      currencyCode: city.country.currencyCode,
      logoUrl: restaurant.logoUrl,
      coverImageUrl: restaurant.coverImageUrl,
      priceRange: restaurant.priceRange,
      deliveryFeeCents: restaurant.deliveryFeeCents,
      minimumOrderCents: restaurant.minimumOrderCents,
      preparationMinutes: restaurant.preparationMinutes,
      cuisineTypes: [...restaurant.cuisineTypes]
        .sort((a, b) => a.name.localeCompare(b.name, 'fr'))
        .map(({ slug, name }) => ({ slug, name })),
      openingHours: [...restaurant.openingHours]
        .sort(
          (a, b) =>
            a.dayOfWeek - b.dayOfWeek || a.opensAt.localeCompare(b.opensAt),
        )
        .map((slot) => ({
          dayOfWeek: slot.dayOfWeek,
          opensAt: slot.opensAt.slice(0, 5),
          closesAt: slot.closesAt.slice(0, 5),
        })),
    };
  }
}
