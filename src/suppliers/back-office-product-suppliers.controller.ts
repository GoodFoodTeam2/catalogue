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
import { SetProductSuppliersDto } from './dto/set-product-suppliers.dto';
import { SupplierResponseDto } from './dto/supplier-response.dto';
import { ProductSuppliersService } from './product-suppliers.service';

@ApiTags('Back-office')
@ApiUnauthorizedResponse({ description: 'Jeton absent ou invalide' })
@ApiForbiddenResponse({
  description: "Rôle non autorisé ou restaurant d'un autre franchisé",
})
@ApiNotFoundResponse({ description: 'Produit absent de ce restaurant' })
@BackOfficeRestaurant()
@Controller({
  path: 'back-office/restaurants/:restaurantId/products/:productId/suppliers',
  version: '1',
})
export class BackOfficeProductSuppliersController {
  constructor(private readonly productSuppliers: ProductSuppliersService) {}

  @Get()
  @ApiOperation({ summary: "Fournisseurs d'un plat, triés par nom" })
  findAll(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('productId', ParseUUIDPipe) productId: string,
  ): Promise<SupplierResponseDto[]> {
    return this.productSuppliers.findForProduct(restaurantId, productId);
  }

  @Put()
  @ApiOperation({
    summary: "Remplacer les fournisseurs d'un plat",
    description:
      'La liste supplierIds remplace la précédente ; une liste vide retire tous les fournisseurs.',
  })
  @ApiBadRequestResponse({
    description: 'Corps invalide ou fournisseur inconnu pour ce restaurant',
  })
  replace(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() dto: SetProductSuppliersDto,
  ): Promise<SupplierResponseDto[]> {
    return this.productSuppliers.replaceForProduct(
      restaurantId,
      productId,
      dto.supplierIds,
    );
  }
}
