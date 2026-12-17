import { AllergenCode } from '../../allergens/allergen-code.enum';
import { Allergen } from '../../allergens/entities/allergen.entity';
import { MenuCategory } from '../../categories/entities/menu-category.entity';
import { Product } from '../entities/product.entity';
import { ProductSummaryResponseDto } from './product-summary-response.dto';

const product = Object.assign(new Product(), {
  id: 'product-1',
  name: 'Le Classic Smash',
  description: 'Double steak',
  priceCents: 1190,
  imageUrl: null,
  isVegetarian: false,
  isAvailable: false,
  categoryId: 'category-1',
  category: Object.assign(new MenuCategory(), {
    id: 'category-1',
    name: 'Smash burgers',
    restaurantId: 'restaurant-1',
  }),
  allergens: [
    Object.assign(new Allergen(), {
      code: AllergenCode.GLUTEN,
      name: 'Gluten',
    }),
  ],
});

describe('ProductSummaryResponseDto.fromEntity', () => {
  it('expose le produit avec sa catégorie et ses allergènes', () => {
    expect(ProductSummaryResponseDto.fromEntity(product, true)).toEqual({
      id: 'product-1',
      name: 'Le Classic Smash',
      description: 'Double steak',
      priceCents: 1190,
      imageUrl: null,
      isVegetarian: false,
      isAvailable: false,
      category: { id: 'category-1', name: 'Smash burgers' },
      allergens: [{ code: 'gluten', name: 'Gluten' }],
      hasOptions: true,
    });
  });

  it('n’expose pas les données internes', () => {
    const dto = ProductSummaryResponseDto.fromEntity(product, false);

    expect(dto).not.toHaveProperty('categoryId');
    expect(dto.category).not.toHaveProperty('restaurantId');
  });
});
