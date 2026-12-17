import { ProductCategoryResponseDto } from '../../products/dto/product-summary-response.dto';
import { Product } from '../../products/entities/product.entity';

export class SupplierProductResponseDto {
  id: string;
  name: string;
  isAvailable: boolean;
  category: ProductCategoryResponseDto;

  static fromEntity(product: Product): SupplierProductResponseDto {
    return {
      id: product.id,
      name: product.name,
      isAvailable: product.isAvailable,
      category: {
        id: product.category.id,
        name: product.category.name,
      },
    };
  }
}
