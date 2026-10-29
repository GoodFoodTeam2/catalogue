import { Controller, Get, Param } from '@nestjs/common';
import {
  ApiNotFoundResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { RestaurantResponseDto } from './dto/restaurant-response.dto';
import { RestaurantsService } from './restaurants.service';

@ApiTags('Restaurants')
@Controller({ path: 'restaurants', version: '1' })
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @Get(':idOrSlug')
  @ApiOperation({ summary: "Fiche d'un restaurant" })
  @ApiParam({
    name: 'idOrSlug',
    description: 'Identifiant (UUID) ou slug du restaurant',
    example: 'smash-capitole',
  })
  @ApiNotFoundResponse({ description: 'Restaurant inconnu ou inactif' })
  async findOne(
    @Param('idOrSlug') idOrSlug: string,
  ): Promise<RestaurantResponseDto> {
    const restaurant =
      await this.restaurantsService.findActiveByIdOrSlug(idOrSlug);
    return RestaurantResponseDto.fromEntity(restaurant);
  }
}
