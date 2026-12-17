import { RestaurantSummaryResponseDto } from './restaurant-summary-response.dto';

export class RestaurantPageResponseDto {
  items: RestaurantSummaryResponseDto[];
  total: number;
  page: number;
  limit: number;
}
