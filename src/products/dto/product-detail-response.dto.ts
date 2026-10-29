import { ProductOption } from '../entities/product-option.entity';
import { Product } from '../entities/product.entity';
import { ProductSummaryResponseDto } from './product-summary-response.dto';

export class OptionChoiceResponseDto {
  id: string;
  label: string;
  priceDeltaCents: number;
  isAvailable: boolean;
}

export class ProductOptionResponseDto {
  id: string;
  label: string;
  description: string | null;
  minSelections: number;
  maxSelections: number;
  choices: OptionChoiceResponseDto[];

  static fromEntity(option: ProductOption): ProductOptionResponseDto {
    return {
      id: option.id,
      label: option.label,
      description: option.description,
      minSelections: option.minSelections,
      maxSelections: option.maxSelections,
      choices: option.choices.map((choice) => ({
        id: choice.id,
        label: choice.label,
        priceDeltaCents: choice.priceDeltaCents,
        isAvailable: choice.isAvailable,
      })),
    };
  }
}

export class ProductDetailResponseDto extends ProductSummaryResponseDto {
  options: ProductOptionResponseDto[];

  static fromEntity(product: Product): ProductDetailResponseDto {
    return {
      ...ProductSummaryResponseDto.fromEntity(
        product,
        product.options.length > 0,
      ),
      options: product.options.map((option) =>
        ProductOptionResponseDto.fromEntity(option),
      ),
    };
  }
}
