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
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { SupplierProductResponseDto } from './dto/supplier-product-response.dto';
import { SupplierResponseDto } from './dto/supplier-response.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { SuppliersService } from './suppliers.service';

@ApiTags('Back-office')
@ApiUnauthorizedResponse({ description: 'Jeton absent ou invalide' })
@ApiForbiddenResponse({
  description: "Rôle non autorisé ou restaurant d'un autre franchisé",
})
@BackOfficeRestaurant()
@Controller({
  path: 'back-office/restaurants/:restaurantId/suppliers',
  version: '1',
})
export class BackOfficeSuppliersController {
  constructor(private readonly suppliersService: SuppliersService) {}

  @Get()
  @ApiOperation({ summary: "Fournisseurs d'un restaurant, triés par nom" })
  findAll(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
  ): Promise<SupplierResponseDto[]> {
    return this.suppliersService.findAllForRestaurant(restaurantId);
  }

  @Post()
  @ApiOperation({ summary: 'Créer un fournisseur' })
  @ApiConflictResponse({ description: 'Nom déjà utilisé dans ce restaurant' })
  create(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Body() dto: CreateSupplierDto,
  ): Promise<SupplierResponseDto> {
    return this.suppliersService.create(restaurantId, dto);
  }

  @Get(':supplierId/products')
  @ApiOperation({
    summary: 'Plats approvisionnés par un fournisseur, triés par nom',
  })
  @ApiNotFoundResponse({ description: 'Fournisseur absent de ce restaurant' })
  findProducts(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('supplierId', ParseUUIDPipe) supplierId: string,
  ): Promise<SupplierProductResponseDto[]> {
    return this.suppliersService.findProducts(restaurantId, supplierId);
  }

  @Patch(':supplierId')
  @ApiOperation({ summary: 'Modifier un fournisseur' })
  @ApiNotFoundResponse({ description: 'Fournisseur absent de ce restaurant' })
  @ApiConflictResponse({ description: 'Nom déjà utilisé dans ce restaurant' })
  update(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('supplierId', ParseUUIDPipe) supplierId: string,
    @Body() dto: UpdateSupplierDto,
  ): Promise<SupplierResponseDto> {
    return this.suppliersService.update(restaurantId, supplierId, dto);
  }

  @Delete(':supplierId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Supprimer un fournisseur associé à aucun plat' })
  @ApiNotFoundResponse({ description: 'Fournisseur absent de ce restaurant' })
  @ApiConflictResponse({
    description: 'Le fournisseur est encore associé à des plats',
  })
  remove(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('supplierId', ParseUUIDPipe) supplierId: string,
  ): Promise<void> {
    return this.suppliersService.remove(restaurantId, supplierId);
  }
}
