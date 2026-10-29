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
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { BackOfficeRestaurant } from '../auth/decorators/back-office.decorator';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductDetailResponseDto } from './dto/product-detail-response.dto';
import { ProductSummaryResponseDto } from './dto/product-summary-response.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsManagementService } from './products-management.service';

@ApiTags('Back-office')
@ApiUnauthorizedResponse({ description: 'Jeton absent ou invalide' })
@ApiForbiddenResponse({
  description: "Rôle non autorisé ou restaurant d'un autre franchisé",
})
@BackOfficeRestaurant()
@Controller({
  path: 'back-office/restaurants/:restaurantId/products',
  version: '1',
})
export class BackOfficeProductsController {
  constructor(private readonly productsManagement: ProductsManagementService) {}

  @Get()
  @ApiOperation({
    summary: "Produits d'un restaurant, y compris des catégories désactivées",
  })
  findAll(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
  ): Promise<ProductSummaryResponseDto[]> {
    return this.productsManagement.findAll(restaurantId);
  }

  @Get(':productId')
  @ApiOperation({ summary: "Fiche détaillée d'un produit" })
  @ApiNotFoundResponse({ description: 'Produit absent de ce restaurant' })
  findOne(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('productId', ParseUUIDPipe) productId: string,
  ): Promise<ProductDetailResponseDto> {
    return this.productsManagement.findOne(restaurantId, productId);
  }

  @Post()
  @ApiOperation({ summary: 'Créer un produit' })
  @ApiBadRequestResponse({
    description: 'Corps invalide ou catégorie inconnue pour ce restaurant',
  })
  @ApiConflictResponse({ description: 'Nom déjà utilisé dans la catégorie' })
  create(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Body() dto: CreateProductDto,
  ): Promise<ProductDetailResponseDto> {
    return this.productsManagement.create(restaurantId, dto);
  }

  @Patch(':productId')
  @ApiOperation({
    summary: 'Modifier, déplacer ou désactiver un produit',
    description:
      'Désactiver un produit : isAvailable à false (il reste visible, en rupture). La liste allergens remplace la précédente.',
  })
  @ApiBadRequestResponse({
    description: 'Corps invalide ou catégorie inconnue pour ce restaurant',
  })
  @ApiNotFoundResponse({ description: 'Produit absent de ce restaurant' })
  @ApiConflictResponse({ description: 'Nom déjà utilisé dans la catégorie' })
  update(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() dto: UpdateProductDto,
  ): Promise<ProductDetailResponseDto> {
    return this.productsManagement.update(restaurantId, productId, dto);
  }

  @Delete(':productId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Supprimer définitivement un produit et ses options',
  })
  @ApiNotFoundResponse({ description: 'Produit absent de ce restaurant' })
  remove(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('productId', ParseUUIDPipe) productId: string,
  ): Promise<void> {
    return this.productsManagement.remove(restaurantId, productId);
  }
}
