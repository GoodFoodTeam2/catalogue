import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from '../products/entities/product.entity';
import { RestaurantsModule } from '../restaurants/restaurants.module';
import { BackOfficeCategoriesController } from './back-office-categories.controller';
import { CategoriesService } from './categories.service';
import { MenuCategory } from './entities/menu-category.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([MenuCategory, Product]),
    RestaurantsModule,
  ],
  controllers: [BackOfficeCategoriesController],
  providers: [CategoriesService],
  exports: [TypeOrmModule],
})
export class CategoriesModule {}
