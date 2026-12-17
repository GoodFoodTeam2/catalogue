import {
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { Trim } from '../../common/transformers/query-params';
import { MAX_STOCK_QUANTITY } from './create-ingredient.dto';

export class UpdateIngredientDto {
  @ValidateIf((dto: UpdateIngredientDto) => dto.name !== undefined)
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name?: string;

  @ValidateIf((dto: UpdateIngredientDto) => dto.stockQuantity !== undefined)
  @IsInt()
  @Min(0)
  @Max(MAX_STOCK_QUANTITY)
  stockQuantity?: number;
}
