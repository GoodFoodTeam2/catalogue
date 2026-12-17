import { Restaurant } from '../entities/restaurant.entity';
import {
  AddressResponseDto,
  CuisineTypeResponseDto,
  toAddress,
  toCuisineTypes,
} from './restaurant-response.dto';

export class RestaurantSummaryResponseDto {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  address: AddressResponseDto;
  logoUrl: string | null;
  coverImageUrl: string | null;
  priceRange: number;
  deliveryFeeCents: number;
  minimumOrderCents: number;
  preparationMinutes: number;
  cuisineTypes: CuisineTypeResponseDto[];
  distanceKm: number | null;

  static fromEntity(
    restaurant: Restaurant,
    distanceKm: number | null = null,
  ): RestaurantSummaryResponseDto {
    return {
      id: restaurant.id,
      slug: restaurant.slug,
      name: restaurant.name,
      description: restaurant.description,
      address: toAddress(restaurant),
      logoUrl: restaurant.logoUrl,
      coverImageUrl: restaurant.coverImageUrl,
      priceRange: restaurant.priceRange,
      deliveryFeeCents: restaurant.deliveryFeeCents,
      minimumOrderCents: restaurant.minimumOrderCents,
      preparationMinutes: restaurant.preparationMinutes,
      cuisineTypes: toCuisineTypes(restaurant),
      distanceKm:
        distanceKm === null ? null : Math.round(distanceKm * 100) / 100,
    };
  }
}
