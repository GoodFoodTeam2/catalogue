import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OpeningHour } from './entities/opening-hour.entity';
import { Restaurant } from './entities/restaurant.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Restaurant, OpeningHour])],
  exports: [TypeOrmModule],
})
export class RestaurantsModule {}
