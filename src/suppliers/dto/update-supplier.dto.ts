import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { Trim } from '../../common/transformers/query-params';
import { E164_PATTERN } from './create-supplier.dto';

export class UpdateSupplierDto {
  @ValidateIf((dto: UpdateSupplierDto) => dto.name !== undefined)
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(150)
  contactName?: string | null;

  @IsOptional()
  @Trim()
  @IsEmail()
  @MaxLength(254)
  email?: string | null;

  /** Format E.164 (+33199001234). */
  @IsOptional()
  @Trim()
  @Matches(E164_PATTERN, {
    message: 'phone doit être au format E.164 (+33199001234)',
  })
  phone?: string | null;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(1000)
  notes?: string | null;
}
