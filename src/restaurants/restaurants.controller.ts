import { Controller, Get, Param, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { FindRestaurantsQueryDto } from './dto/find-restaurants-query.dto';
import { RestaurantResponseDto } from './dto/restaurant-response.dto';
import { RestaurantPageResponseDto } from './dto/restaurant-page-response.dto';
import { RestaurantsService } from './restaurants.service';

@ApiTags('Restaurants')
@Controller({ path: 'restaurants', version: '1' })
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @Get()
  @ApiOperation({
    summary: 'Restaurants actifs',
    description:
      'Liste paginée (`page`, `limit`, 20 par page par défaut, 100 au plus), triée par nom. Avec `latitude` et `longitude`, triée par distance croissante et chaque restaurant porte `distanceKm`. Recherche facultative sur le nom du restaurant ou celui de ses produits (ex. « spaghetti »), sans tenir compte des accents ni de la casse, tolérante aux fautes de frappe à partir de 4 caractères.',
  })
  @ApiBadRequestResponse({ description: 'Paramètre invalide ou inconnu' })
  findAll(
    @Query() query: FindRestaurantsQueryDto,
  ): Promise<RestaurantPageResponseDto> {
    return this.restaurantsService.findActive(query);
  }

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
