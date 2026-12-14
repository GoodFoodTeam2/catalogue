import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from '../products/entities/product.entity';
import { RestaurantsModule } from '../restaurants/restaurants.module';
import { Supplier } from '../suppliers/entities/supplier.entity';
import { BackOfficeSupplierIngredientsController } from './back-office-supplier-ingredients.controller';
import { Ingredient } from './entities/ingredient.entity';
import { SupplierIngredientsService } from './supplier-ingredients.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Ingredient, Supplier, Product]),
    RestaurantsModule,
  ],
  controllers: [BackOfficeSupplierIngredientsController],
  providers: [SupplierIngredientsService],
  exports: [TypeOrmModule],
})
export class IngredientsModule {}
