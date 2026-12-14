import { ArrayUnique, IsArray, IsUUID } from 'class-validator';

export class SetProductIngredientsDto {
  @IsArray()
  @ArrayUnique()
  @IsUUID('all', { each: true })
  ingredientIds: string[];
}
