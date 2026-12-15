import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { CuisineTypesModule } from '../cuisine-types/cuisine-types.module';
import { GeographyModule } from '../geography/geography.module';
import { BackOfficeRestaurantsController } from './back-office-restaurants.controller';
import { OpeningHour } from './entities/opening-hour.entity';
import { Restaurant } from './entities/restaurant.entity';
import { RestaurantsController } from './restaurants.controller';
import { RestaurantsManagementService } from './restaurants-management.service';
import { RestaurantsService } from './restaurants.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Restaurant, OpeningHour]),
    AuthModule,
    GeographyModule,
    CuisineTypesModule,
  ],
  controllers: [RestaurantsController, BackOfficeRestaurantsController],
  providers: [RestaurantsService, RestaurantsManagementService],
  exports: [TypeOrmModule, RestaurantsService, AuthModule],
})
export class RestaurantsModule {}
