import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Trim } from '../../common/transformers/query-params';
import { MAX_PRICE_CENTS } from './create-product.dto';

export const MAX_CHOICES = 50;

export class WriteOptionChoiceDto {
  @IsOptional()
  @IsUUID()
  id?: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  label: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_PRICE_CENTS)
  priceDeltaCents?: number;

  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;
}

export class WriteOptionDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  label: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(1000)
  description?: string | null;

  @IsInt()
  @Min(0)
  @Max(MAX_CHOICES)
  minSelections: number;

  @IsInt()
  @Min(1)
  @Max(MAX_CHOICES)
  maxSelections: number;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(MAX_CHOICES)
  @ValidateNested({ each: true })
  @Type(() => WriteOptionChoiceDto)
  choices: WriteOptionChoiceDto[];
}
