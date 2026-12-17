import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Ingredient } from '../ingredients/entities/ingredient.entity';
import { Product } from '../products/entities/product.entity';
import { RestaurantsModule } from '../restaurants/restaurants.module';
import { BackOfficeProductSuppliersController } from './back-office-product-suppliers.controller';
import { BackOfficeSuppliersController } from './back-office-suppliers.controller';
import { Supplier } from './entities/supplier.entity';
import { ProductSuppliersService } from './product-suppliers.service';
import { SuppliersImportService } from './suppliers-import.service';
import { SuppliersService } from './suppliers.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Supplier, Product, Ingredient]),
    RestaurantsModule,
  ],
  controllers: [
    BackOfficeSuppliersController,
    BackOfficeProductSuppliersController,
  ],
  providers: [
    SuppliersService,
    ProductSuppliersService,
    SuppliersImportService,
  ],
  exports: [TypeOrmModule],
})
export class SuppliersModule {}
