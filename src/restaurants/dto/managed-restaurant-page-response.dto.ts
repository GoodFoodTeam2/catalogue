import { ManagedRestaurantResponseDto } from './managed-restaurant-response.dto';

export class ManagedRestaurantPageResponseDto {
  items: ManagedRestaurantResponseDto[];
  total: number;
  page: number;
  limit: number;
}
