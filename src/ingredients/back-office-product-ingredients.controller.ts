import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Put,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { BackOfficeRestaurant } from '../auth/decorators/back-office.decorator';
import { RestaurantIngredientResponseDto } from './dto/restaurant-ingredient-response.dto';
import { SetProductIngredientsDto } from './dto/set-product-ingredients.dto';
import { ProductIngredientsService } from './product-ingredients.service';

@ApiTags('Back-office')
@ApiUnauthorizedResponse({ description: 'Jeton absent ou invalide' })
@ApiForbiddenResponse({
  description: "Rôle non autorisé ou restaurant d'un autre franchisé",
})
@ApiNotFoundResponse({ description: 'Produit absent de ce restaurant' })
@BackOfficeRestaurant()
@Controller({
  path: 'back-office/restaurants/:restaurantId/products/:productId/ingredients',
  version: '1',
})
export class BackOfficeProductIngredientsController {
  constructor(private readonly productIngredients: ProductIngredientsService) {}

  @Get()
  @ApiOperation({
    summary: "Ingrédients d'un plat avec leur stock et leur fournisseur",
    description: 'Triés par nom. Le stock se modifie depuis le fournisseur.',
  })
  findAll(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('productId', ParseUUIDPipe) productId: string,
  ): Promise<RestaurantIngredientResponseDto[]> {
    return this.productIngredients.findForProduct(restaurantId, productId);
  }

  @Put()
  @ApiOperation({
    summary: "Remplacer les ingrédients d'un plat",
    description:
      'La liste ingredientIds remplace la précédente ; une liste vide retire tous les ingrédients. Les ingrédients eux-mêmes ne sont pas modifiés.',
  })
  @ApiBadRequestResponse({
    description: 'Corps invalide ou ingrédient inconnu pour ce restaurant',
  })
  replace(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() dto: SetProductIngredientsDto,
  ): Promise<RestaurantIngredientResponseDto[]> {
    return this.productIngredients.replaceForProduct(
      restaurantId,
      productId,
      dto.ingredientIds,
    );
  }
}
