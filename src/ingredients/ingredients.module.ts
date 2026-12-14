import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from '../products/entities/product.entity';
import { RestaurantsModule } from '../restaurants/restaurants.module';
import { Supplier } from '../suppliers/entities/supplier.entity';
import { BackOfficeProductIngredientsController } from './back-office-product-ingredients.controller';
import { BackOfficeRestaurantIngredientsController } from './back-office-restaurant-ingredients.controller';
import { BackOfficeSupplierIngredientsController } from './back-office-supplier-ingredients.controller';
import { Ingredient } from './entities/ingredient.entity';
import { ProductIngredientsService } from './product-ingredients.service';
import { RestaurantIngredientsService } from './restaurant-ingredients.service';
import { SupplierIngredientsService } from './supplier-ingredients.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Ingredient, Supplier, Product]),
    RestaurantsModule,
  ],
  controllers: [
    BackOfficeSupplierIngredientsController,
    BackOfficeRestaurantIngredientsController,
    BackOfficeProductIngredientsController,
  ],
  providers: [
    SupplierIngredientsService,
    RestaurantIngredientsService,
    ProductIngredientsService,
  ],
  exports: [TypeOrmModule],
})
export class IngredientsModule {}
