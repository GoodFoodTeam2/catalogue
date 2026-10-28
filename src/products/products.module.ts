import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OptionGroup } from './entities/option-group.entity';
import { Product } from './entities/product.entity';
import { ProductOption } from './entities/product-option.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Product, OptionGroup, ProductOption])],
  exports: [TypeOrmModule],
})
export class ProductsModule {}
