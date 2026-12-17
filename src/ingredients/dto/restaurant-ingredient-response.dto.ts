import { Ingredient } from '../entities/ingredient.entity';
import { IngredientResponseDto } from './ingredient-response.dto';

export class IngredientSupplierResponseDto {
  id: string;
  name: string;
}

export class RestaurantIngredientResponseDto extends IngredientResponseDto {
  supplier: IngredientSupplierResponseDto;

  static fromEntity(ingredient: Ingredient): RestaurantIngredientResponseDto {
    return {
      ...IngredientResponseDto.fromEntity(ingredient),
      supplier: { id: ingredient.supplier.id, name: ingredient.supplier.name },
    };
  }
}
