import { Controller, Get, Param } from '@nestjs/common';
import { RestaurantResponseDto } from './dto/restaurant-response.dto';
import { RestaurantsService } from './restaurants.service';

@Controller({ path: 'restaurants', version: '1' })
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  /** Fiche d'un restaurant, par identifiant ou par slug. */
  @Get(':idOrSlug')
  async findOne(
    @Param('idOrSlug') idOrSlug: string,
  ): Promise<RestaurantResponseDto> {
    const restaurant =
      await this.restaurantsService.findActiveByIdOrSlug(idOrSlug);
    return RestaurantResponseDto.fromEntity(restaurant);
  }
}
