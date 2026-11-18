import { ArrayUnique, IsArray, IsUUID } from 'class-validator';

export class SetProductSuppliersDto {
  @IsArray()
  @ArrayUnique()
  @IsUUID('all', { each: true })
  supplierIds: string[];
}
