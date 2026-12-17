import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AllergensModule } from './allergens/allergens.module';
import { AppService } from './app.service';
import { CategoriesModule } from './categories/categories.module';
import { CuisineTypesModule } from './cuisine-types/cuisine-types.module';
import { buildDataSourceOptions } from './database/database.config';
import { GeographyModule } from './geography/geography.module';
import { HealthModule } from './health/health.module';
import { IngredientsModule } from './ingredients/ingredients.module';
import { ProductsModule } from './products/products.module';
import { RestaurantsModule } from './restaurants/restaurants.module';
import { SuppliersModule } from './suppliers/suppliers.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      useFactory: () => buildDataSourceOptions(),
    }),
    HealthModule,
    GeographyModule,
    CuisineTypesModule,
    RestaurantsModule,
    CategoriesModule,
    AllergensModule,
    ProductsModule,
    SuppliersModule,
    IngredientsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
