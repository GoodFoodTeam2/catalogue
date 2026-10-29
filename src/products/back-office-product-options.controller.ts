import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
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
import { ProductOptionResponseDto } from './dto/product-detail-response.dto';
import { WriteOptionDto } from './dto/write-option.dto';
import { ProductOptionsManagementService } from './product-options-management.service';

@ApiTags('Back-office')
@ApiUnauthorizedResponse({ description: 'Jeton absent ou invalide' })
@ApiForbiddenResponse({
  description: "Rôle non autorisé ou restaurant d'un autre franchisé",
})
@BackOfficeRestaurant()
@Controller({
  path: 'back-office/restaurants/:restaurantId/products/:productId/options',
  version: '1',
})
export class BackOfficeProductOptionsController {
  constructor(
    private readonly optionsManagement: ProductOptionsManagementService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Créer une option avec ses choix' })
  @ApiBadRequestResponse({
    description:
      'Corps invalide : aucun choix, minSelections > maxSelections ou > nombre de choix',
  })
  @ApiNotFoundResponse({ description: 'Produit absent de ce restaurant' })
  create(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() dto: WriteOptionDto,
  ): Promise<ProductOptionResponseDto> {
    return this.optionsManagement.create(restaurantId, productId, dto);
  }

  @Put(':optionId')
  @ApiOperation({
    summary: 'Remplacer une option et ses choix',
    description:
      'Choix avec id : mis à jour (id conservé). Choix sans id : créé. Choix existant absent de la liste : supprimé.',
  })
  @ApiBadRequestResponse({
    description:
      'Corps invalide, règles de sélection non respectées ou id de choix inconnu',
  })
  @ApiNotFoundResponse({ description: 'Option absente de ce produit' })
  replace(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('productId', ParseUUIDPipe) productId: string,
    @Param('optionId', ParseUUIDPipe) optionId: string,
    @Body() dto: WriteOptionDto,
  ): Promise<ProductOptionResponseDto> {
    return this.optionsManagement.replace(
      restaurantId,
      productId,
      optionId,
      dto,
    );
  }

  @Delete(':optionId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Supprimer une option et tous ses choix' })
  @ApiNotFoundResponse({ description: 'Option absente de ce produit' })
  remove(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('productId', ParseUUIDPipe) productId: string,
    @Param('optionId', ParseUUIDPipe) optionId: string,
  ): Promise<void> {
    return this.optionsManagement.remove(restaurantId, productId, optionId);
  }
}
