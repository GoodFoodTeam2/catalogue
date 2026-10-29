import { Restaurant } from '../entities/restaurant.entity';

export class ManagedRestaurantResponseDto {
  id: string;
  slug: string;
  name: string;
  city: string;
  isActive: boolean;

  static fromEntity(restaurant: Restaurant): ManagedRestaurantResponseDto {
    return {
      id: restaurant.id,
      slug: restaurant.slug,
      name: restaurant.name,
      city: restaurant.city.name,
      isActive: restaurant.isActive,
    };
  }
}
