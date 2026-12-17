import { MenuCategory } from '../../categories/entities/menu-category.entity';
import { OptionChoice } from '../entities/option-choice.entity';
import { ProductOption } from '../entities/product-option.entity';
import { Product } from '../entities/product.entity';
import { ProductDetailResponseDto } from './product-detail-response.dto';

function buildProduct(options: ProductOption[]): Product {
  return Object.assign(new Product(), {
    id: 'product-1',
    name: 'Le Classic Smash',
    description: 'Double steak',
    priceCents: 1190,
    imageUrl: null,
    isVegetarian: false,
    isAvailable: true,
    category: Object.assign(new MenuCategory(), {
      id: 'category-1',
      name: 'Smash burgers',
    }),
    allergens: [],
    options,
  });
}

const extras = Object.assign(new ProductOption(), {
  id: 'option-1',
  productId: 'product-1',
  label: 'Suppléments',
  description: 'Jusqu’à 3 suppléments',
  minSelections: 0,
  maxSelections: 3,
  choices: [
    Object.assign(new OptionChoice(), {
      id: 'choice-1',
      optionId: 'option-1',
      label: 'Bacon',
      priceDeltaCents: 150,
      isAvailable: true,
    }),
    Object.assign(new OptionChoice(), {
      id: 'choice-2',
      optionId: 'option-1',
      label: 'Œuf mariné',
      priceDeltaCents: 100,
      isAvailable: false,
    }),
  ],
});

describe('ProductDetailResponseDto.fromEntity', () => {
  it('reprend les champs de la liste', () => {
    const dto = ProductDetailResponseDto.fromEntity(buildProduct([extras]));

    expect(dto).toMatchObject({
      id: 'product-1',
      name: 'Le Classic Smash',
      priceCents: 1190,
      category: { id: 'category-1', name: 'Smash burgers' },
      hasOptions: true,
    });
  });

  it('expose les options et leurs choix', () => {
    const dto = ProductDetailResponseDto.fromEntity(buildProduct([extras]));

    expect(dto.options).toEqual([
      {
        id: 'option-1',
        label: 'Suppléments',
        description: 'Jusqu’à 3 suppléments',
        minSelections: 0,
        maxSelections: 3,
        choices: [
          {
            id: 'choice-1',
            label: 'Bacon',
            priceDeltaCents: 150,
            isAvailable: true,
          },
          {
            id: 'choice-2',
            label: 'Œuf mariné',
            priceDeltaCents: 100,
            isAvailable: false,
          },
        ],
      },
    ]);
  });

  it('renvoie une liste vide pour un produit sans option', () => {
    const dto = ProductDetailResponseDto.fromEntity(buildProduct([]));

    expect(dto.options).toEqual([]);
    expect(dto.hasOptions).toBe(false);
  });

  it('n’expose pas les clés étrangères internes', () => {
    const dto = ProductDetailResponseDto.fromEntity(buildProduct([extras]));

    expect(dto.options[0]).not.toHaveProperty('productId');
    expect(dto.options[0].choices[0]).not.toHaveProperty('optionId');
  });
});
