import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { Trim } from '../../common/transformers/query-params';

export class UpdateCategoryDto {
  @ValidateIf((dto: UpdateCategoryDto) => dto.name !== undefined)
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(1000)
  description?: string | null;

  @ValidateIf((dto: UpdateCategoryDto) => dto.isActive !== undefined)
  @IsBoolean()
  isActive?: boolean;
}
