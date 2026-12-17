import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Allergen } from '../allergens/entities/allergen.entity';
import { MenuCategory } from '../categories/entities/menu-category.entity';
import { RestaurantsModule } from '../restaurants/restaurants.module';
import { BackOfficeProductOptionsController } from './back-office-product-options.controller';
import { BackOfficeProductsController } from './back-office-products.controller';
import { Product } from './entities/product.entity';
import { OptionChoice } from './entities/option-choice.entity';
import { ProductOption } from './entities/product-option.entity';
import { ProductOptionsManagementService } from './product-options-management.service';
import { ProductsManagementService } from './products-management.service';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Product,
      ProductOption,
      OptionChoice,
      MenuCategory,
      Allergen,
    ]),
    RestaurantsModule,
  ],
  controllers: [
    ProductsController,
    BackOfficeProductsController,
    BackOfficeProductOptionsController,
  ],
  providers: [
    ProductsService,
    ProductsManagementService,
    ProductOptionsManagementService,
  ],
  exports: [TypeOrmModule],
})
export class ProductsModule {}
