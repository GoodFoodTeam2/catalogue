import { Product } from '../entities/product.entity';
import { ProductSummaryResponseDto } from './product-summary-response.dto';

export class ProductOptionResponseDto {
  id: string;
  name: string;
  priceDeltaCents: number;
  isAvailable: boolean;
}

export class OptionGroupResponseDto {
  id: string;
  name: string;
  minSelections: number;
  maxSelections: number;
  options: ProductOptionResponseDto[];
}

export class ProductDetailResponseDto extends ProductSummaryResponseDto {
  optionGroups: OptionGroupResponseDto[];

  static fromEntity(product: Product): ProductDetailResponseDto {
    return {
      ...ProductSummaryResponseDto.fromEntity(
        product,
        product.optionGroups.length > 0,
      ),
      optionGroups: product.optionGroups.map((group) => ({
        id: group.id,
        name: group.name,
        minSelections: group.minSelections,
        maxSelections: group.maxSelections,
        options: group.options.map((option) => ({
          id: option.id,
          name: option.name,
          priceDeltaCents: option.priceDeltaCents,
          isAvailable: option.isAvailable,
        })),
      })),
    };
  }
}
