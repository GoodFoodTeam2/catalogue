import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { BackOfficeRestaurant } from '../auth/decorators/back-office.decorator';
import { CreateIngredientDto } from './dto/create-ingredient.dto';
import { IngredientResponseDto } from './dto/ingredient-response.dto';
import { UpdateIngredientDto } from './dto/update-ingredient.dto';
import { SupplierIngredientsService } from './supplier-ingredients.service';

@ApiTags('Back-office')
@ApiUnauthorizedResponse({ description: 'Jeton absent ou invalide' })
@ApiForbiddenResponse({
  description: "Rôle non autorisé ou restaurant d'un autre franchisé",
})
@ApiNotFoundResponse({ description: 'Fournisseur absent de ce restaurant' })
@BackOfficeRestaurant()
@Controller({
  path: 'back-office/restaurants/:restaurantId/suppliers/:supplierId/ingredients',
  version: '1',
})
export class BackOfficeSupplierIngredientsController {
  constructor(
    private readonly supplierIngredients: SupplierIngredientsService,
  ) {}

  @Get()
  @ApiOperation({
    summary: "Ingrédients d'un fournisseur avec leur stock, triés par nom",
  })
  findAll(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('supplierId', ParseUUIDPipe) supplierId: string,
  ): Promise<IngredientResponseDto[]> {
    return this.supplierIngredients.findAll(restaurantId, supplierId);
  }

  @Post()
  @ApiOperation({
    summary: 'Ajouter un ingrédient et son stock',
    description:
      'Stock en pièces : une pièce permet de faire un plat. En dessous de 5, stockStatus vaut low ; à 0, out_of_stock.',
  })
  @ApiConflictResponse({ description: 'Nom déjà utilisé chez ce fournisseur' })
  create(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('supplierId', ParseUUIDPipe) supplierId: string,
    @Body() dto: CreateIngredientDto,
  ): Promise<IngredientResponseDto> {
    return this.supplierIngredients.create(restaurantId, supplierId, dto);
  }

  @Patch(':ingredientId')
  @ApiOperation({ summary: 'Modifier un ingrédient ou son stock' })
  @ApiConflictResponse({ description: 'Nom déjà utilisé chez ce fournisseur' })
  update(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('supplierId', ParseUUIDPipe) supplierId: string,
    @Param('ingredientId', ParseUUIDPipe) ingredientId: string,
    @Body() dto: UpdateIngredientDto,
  ): Promise<IngredientResponseDto> {
    return this.supplierIngredients.update(
      restaurantId,
      supplierId,
      ingredientId,
      dto,
    );
  }

  @Delete(':ingredientId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Supprimer un ingrédient utilisé par aucun plat' })
  @ApiConflictResponse({
    description: "L'ingrédient est encore utilisé par des plats",
  })
  remove(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('supplierId', ParseUUIDPipe) supplierId: string,
    @Param('ingredientId', ParseUUIDPipe) ingredientId: string,
  ): Promise<void> {
    return this.supplierIngredients.remove(
      restaurantId,
      supplierId,
      ingredientId,
    );
  }
}
