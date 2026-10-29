import { MenuCategory } from '../../categories/entities/menu-category.entity';
import { OptionGroup } from '../entities/option-group.entity';
import { ProductOption } from '../entities/product-option.entity';
import { Product } from '../entities/product.entity';
import { ProductDetailResponseDto } from './product-detail-response.dto';

function buildProduct(optionGroups: OptionGroup[]): Product {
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
    optionGroups,
  });
}

const extras = Object.assign(new OptionGroup(), {
  id: 'group-1',
  productId: 'product-1',
  name: 'Suppléments',
  minSelections: 0,
  maxSelections: 3,
  options: [
    Object.assign(new ProductOption(), {
      id: 'option-1',
      optionGroupId: 'group-1',
      name: 'Bacon',
      priceDeltaCents: 150,
      isAvailable: true,
    }),
    Object.assign(new ProductOption(), {
      id: 'option-2',
      optionGroupId: 'group-1',
      name: 'Œuf mariné',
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

  it('expose les groupes d’options avec leurs règles de choix et leurs options', () => {
    const dto = ProductDetailResponseDto.fromEntity(buildProduct([extras]));

    expect(dto.optionGroups).toEqual([
      {
        id: 'group-1',
        name: 'Suppléments',
        minSelections: 0,
        maxSelections: 3,
        options: [
          {
            id: 'option-1',
            name: 'Bacon',
            priceDeltaCents: 150,
            isAvailable: true,
          },
          {
            id: 'option-2',
            name: 'Œuf mariné',
            priceDeltaCents: 100,
            isAvailable: false,
          },
        ],
      },
    ]);
  });

  it('renvoie une liste vide pour un produit sans option', () => {
    const dto = ProductDetailResponseDto.fromEntity(buildProduct([]));

    expect(dto.optionGroups).toEqual([]);
    expect(dto.hasOptions).toBe(false);
  });

  it('n’expose pas les clés étrangères internes', () => {
    const dto = ProductDetailResponseDto.fromEntity(buildProduct([extras]));

    expect(dto.optionGroups[0]).not.toHaveProperty('productId');
    expect(dto.optionGroups[0].options[0]).not.toHaveProperty('optionGroupId');
  });
});
