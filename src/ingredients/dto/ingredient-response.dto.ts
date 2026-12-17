import { Ingredient } from '../entities/ingredient.entity';
import { StockStatus, stockStatusOf } from '../stock-status';

export class IngredientResponseDto {
  id: string;
  name: string;
  stockQuantity: number;
  stockStatus: StockStatus;

  static fromEntity(ingredient: Ingredient): IngredientResponseDto {
    return {
      id: ingredient.id,
      name: ingredient.name,
      stockQuantity: ingredient.stockQuantity,
      stockStatus: stockStatusOf(ingredient.stockQuantity),
    };
  }
}
