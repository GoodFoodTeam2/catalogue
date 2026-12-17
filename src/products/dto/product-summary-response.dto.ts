import { Product } from '../entities/product.entity';

export class AllergenResponseDto {
  code: string;
  name: string;
}

export class ProductCategoryResponseDto {
  id: string;
  name: string;
}

/**
 * Produit tel qu'affiché dans la liste des plats d'un restaurant.
 * Le front regroupe les produits par catégorie et les trie.
 */
export class ProductSummaryResponseDto {
  id: string;
  name: string;
  description: string | null;
  priceCents: number;
  imageUrl: string | null;
  isVegetarian: boolean;
  /** Faux = en rupture : affiché mais non commandable. */
  isAvailable: boolean;
  category: ProductCategoryResponseDto;
  allergens: AllergenResponseDto[];
  /** Vrai si le produit a des options (cuisson, suppléments...) : voir son détail. */
  hasOptions: boolean;

  /** Le produit doit être chargé avec `category` et `allergens`. */
  static fromEntity(
    product: Product,
    hasOptions: boolean,
  ): ProductSummaryResponseDto {
    return {
      id: product.id,
      name: product.name,
      description: product.description,
      priceCents: product.priceCents,
      imageUrl: product.imageUrl,
      isVegetarian: product.isVegetarian,
      isAvailable: product.isAvailable,
      category: {
        id: product.category.id,
        name: product.category.name,
      },
      allergens: product.allergens.map(({ code, name }) => ({ code, name })),
      hasOptions,
    };
  }
}
