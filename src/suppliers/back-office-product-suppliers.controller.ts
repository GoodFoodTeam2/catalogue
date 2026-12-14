import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import {
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { BackOfficeRestaurant } from '../auth/decorators/back-office.decorator';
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
  @ApiOperation({
    summary: "Fournisseurs d'un plat, triés par nom",
    description:
      'Déduits des ingrédients du plat : pour les changer, modifier ses ingrédients.',
  })
  findAll(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('productId', ParseUUIDPipe) productId: string,
  ): Promise<SupplierResponseDto[]> {
    return this.productSuppliers.findForProduct(restaurantId, productId);
  }
}
