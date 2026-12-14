import { Allergen } from '../allergens/entities/allergen.entity';
import { MenuCategory } from '../categories/entities/menu-category.entity';
import { CuisineType } from '../cuisine-types/entities/cuisine-type.entity';
import { Ingredient } from '../ingredients/entities/ingredient.entity';
import { City } from '../geography/entities/city.entity';
import { Country } from '../geography/entities/country.entity';
import { Product } from '../products/entities/product.entity';
import { OptionChoice } from '../products/entities/option-choice.entity';
import { ProductOption } from '../products/entities/product-option.entity';
import { OpeningHour } from '../restaurants/entities/opening-hour.entity';
import { Restaurant } from '../restaurants/entities/restaurant.entity';
import { Supplier } from '../suppliers/entities/supplier.entity';

/** Toutes les entités du service, déclarées à TypeORM. */
export const ENTITIES = [
  Country,
  City,
  CuisineType,
  Restaurant,
  OpeningHour,
  MenuCategory,
  Allergen,
  Product,
  ProductOption,
  OptionChoice,
  Supplier,
  Ingredient,
];
