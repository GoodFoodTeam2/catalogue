import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import {
  ApiForbiddenResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { BackOfficeRestaurant } from '../auth/decorators/back-office.decorator';
import { FindIngredientsQueryDto } from './dto/find-ingredients-query.dto';
import { RestaurantIngredientResponseDto } from './dto/restaurant-ingredient-response.dto';
import { RestaurantIngredientsService } from './restaurant-ingredients.service';

@ApiTags('Back-office')
@ApiUnauthorizedResponse({ description: 'Jeton absent ou invalide' })
@ApiForbiddenResponse({
  description: "Rôle non autorisé ou restaurant d'un autre franchisé",
})
@BackOfficeRestaurant()
@Controller({
  path: 'back-office/restaurants/:restaurantId/ingredients',
  version: '1',
})
export class BackOfficeRestaurantIngredientsController {
  constructor(
    private readonly restaurantIngredients: RestaurantIngredientsService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Ingrédients du restaurant avec leur stock et leur fournisseur',
    description:
      'Triés par nom. Avec lowStock=true, seuls les ingrédients en stock bas (moins de 5 pièces) ou en rupture, du stock le plus faible au plus élevé : à utiliser pour les alertes de réapprovisionnement.',
  })
  findAll(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Query() query: FindIngredientsQueryDto,
  ): Promise<RestaurantIngredientResponseDto[]> {
    return this.restaurantIngredients.findAll(restaurantId, query.lowStock);
  }
}
