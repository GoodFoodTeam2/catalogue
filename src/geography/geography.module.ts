import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CitiesController } from './cities.controller';
import { City } from './entities/city.entity';
import { Country } from './entities/country.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Country, City])],
  controllers: [CitiesController],
  exports: [TypeOrmModule],
})
export class GeographyModule {}
