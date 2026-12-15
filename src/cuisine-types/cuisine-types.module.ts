import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CuisineTypesController } from './cuisine-types.controller';
import { CuisineType } from './entities/cuisine-type.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CuisineType])],
  controllers: [CuisineTypesController],
  exports: [TypeOrmModule],
})
export class CuisineTypesModule {}
