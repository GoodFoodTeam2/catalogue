import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Allergen } from './entities/allergen.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Allergen])],
  exports: [TypeOrmModule],
})
export class AllergensModule {}
