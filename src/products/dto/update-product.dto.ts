import {
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { AllergenCode } from '../../allergens/allergen-code.enum';
import { Trim } from '../../common/transformers/query-params';
import { MAX_PRICE_CENTS } from './create-product.dto';

const isProvided =
  (property: keyof UpdateProductDto) => (dto: UpdateProductDto) =>
    dto[property] !== undefined;

export class UpdateProductDto {
  @ValidateIf(isProvided('categoryId'))
  @IsUUID()
  categoryId?: string;

  @ValidateIf(isProvided('name'))
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(2000)
  description?: string | null;

  @ValidateIf(isProvided('priceCents'))
  @IsInt()
  @Min(0)
  @Max(MAX_PRICE_CENTS)
  priceCents?: number;

  @IsOptional()
  @IsUrl({ require_protocol: true })
  @MaxLength(500)
  imageUrl?: string | null;

  @ValidateIf(isProvided('isVegetarian'))
  @IsBoolean()
  isVegetarian?: boolean;

  @ValidateIf(isProvided('isAvailable'))
  @IsBoolean()
  isAvailable?: boolean;

  @ValidateIf(isProvided('allergens'))
  @IsArray()
  @ArrayUnique()
  @IsEnum(AllergenCode, { each: true })
  allergens?: AllergenCode[];
}
