import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { BackOfficeRestaurantsController } from './back-office-restaurants.controller';
import { OpeningHour } from './entities/opening-hour.entity';
import { Restaurant } from './entities/restaurant.entity';
import { RestaurantsController } from './restaurants.controller';
import { RestaurantsService } from './restaurants.service';

@Module({
  imports: [TypeOrmModule.forFeature([Restaurant, OpeningHour]), AuthModule],
  controllers: [RestaurantsController, BackOfficeRestaurantsController],
  providers: [RestaurantsService],
  exports: [TypeOrmModule, RestaurantsService, AuthModule],
})
export class RestaurantsModule {}
