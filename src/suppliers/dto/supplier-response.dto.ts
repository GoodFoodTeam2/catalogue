import { Supplier } from '../entities/supplier.entity';

export class SupplierResponseDto {
  id: string;
  name: string;
  contactName: string | null;
  email: string | null;
  phone: string | null;
  notes: string | null;

  static fromEntity(supplier: Supplier): SupplierResponseDto {
    return {
      id: supplier.id,
      name: supplier.name,
      contactName: supplier.contactName,
      email: supplier.email,
      phone: supplier.phone,
      notes: supplier.notes,
    };
  }
}
