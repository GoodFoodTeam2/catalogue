import { Restaurant } from '../entities/restaurant.entity';
import { RestaurantResponseDto } from './restaurant-response.dto';

export class ManagedRestaurantDetailResponseDto extends RestaurantResponseDto {
  cityId: string;
  ownerUserId: string | null;
  isActive: boolean;
  cuisineTypeIds: string[];

  static fromEntity(
    restaurant: Restaurant,
  ): ManagedRestaurantDetailResponseDto {
    return {
      ...RestaurantResponseDto.fromEntity(restaurant),
      cityId: restaurant.cityId,
      ownerUserId: restaurant.ownerUserId,
      isActive: restaurant.isActive,
      cuisineTypeIds: restaurant.cuisineTypes.map(({ id }) => id),
    };
  }
}
