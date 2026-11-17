import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from '../products/entities/product.entity';
import { RestaurantsModule } from '../restaurants/restaurants.module';
import { BackOfficeSuppliersController } from './back-office-suppliers.controller';
import { Supplier } from './entities/supplier.entity';
import { SuppliersService } from './suppliers.service';

@Module({
  imports: [TypeOrmModule.forFeature([Supplier, Product]), RestaurantsModule],
  controllers: [BackOfficeSuppliersController],
  providers: [SuppliersService],
  exports: [TypeOrmModule],
})
export class SuppliersModule {}
