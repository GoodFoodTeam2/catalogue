import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CuisineType } from './entities/cuisine-type.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CuisineType])],
  exports: [TypeOrmModule],
})
export class CuisineTypesModule {}
