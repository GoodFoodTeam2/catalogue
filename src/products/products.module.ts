import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Allergen } from '../allergens/entities/allergen.entity';
import { MenuCategory } from '../categories/entities/menu-category.entity';
import { RestaurantsModule } from '../restaurants/restaurants.module';
import { BackOfficeProductsController } from './back-office-products.controller';
import { OptionGroup } from './entities/option-group.entity';
import { Product } from './entities/product.entity';
import { ProductOption } from './entities/product-option.entity';
import { ProductsManagementService } from './products-management.service';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Product,
      OptionGroup,
      ProductOption,
      MenuCategory,
      Allergen,
    ]),
    RestaurantsModule,
  ],
  controllers: [ProductsController, BackOfficeProductsController],
  providers: [ProductsService, ProductsManagementService],
  exports: [TypeOrmModule],
})
export class ProductsModule {}
