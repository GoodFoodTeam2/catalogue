import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateProductDto } from './create-product.dto';
import { UpdateProductDto } from './update-product.dto';

const CATEGORY_ID = '01a181e3-dd30-7db8-8a61-f34334033828';

async function invalidProperties<T extends object>(
  dtoClass: new () => T,
  body: Record<string, unknown>,
): Promise<string[]> {
  const errors = await validate(plainToInstance(dtoClass, body), {
    whitelist: true,
    forbidNonWhitelisted: true,
  });
  return errors.map((error) => error.property);
}

const validProduct = {
  categoryId: CATEGORY_ID,
  name: 'Le Classic Smash',
  priceCents: 1190,
};

describe('CreateProductDto', () => {
  it('accepte un produit minimal', async () => {
    expect(await invalidProperties(CreateProductDto, validProduct)).toEqual([]);
  });

  it('accepte un produit complet', async () => {
    expect(
      await invalidProperties(CreateProductDto, {
        ...validProduct,
        description: 'Double steak',
        imageUrl: 'https://cdn.goodfood.example/smash.jpg',
        isVegetarian: false,
        isAvailable: true,
        allergens: ['gluten', 'milk'],
      }),
    ).toEqual([]);
  });

  it.each([
    [{ ...validProduct, categoryId: 'burgers' }, 'categoryId'],
    [{ ...validProduct, name: ' ' }, 'name'],
    [{ ...validProduct, priceCents: -1 }, 'priceCents'],
    [{ ...validProduct, priceCents: 11.9 }, 'priceCents'],
    [{ ...validProduct, priceCents: '1190' }, 'priceCents'],
    [{ ...validProduct, imageUrl: 'smash.jpg' }, 'imageUrl'],
    [{ ...validProduct, allergens: ['gluten', 'chocolat'] }, 'allergens'],
    [{ ...validProduct, allergens: ['gluten', 'gluten'] }, 'allergens'],
    [{ ...validProduct, restaurantId: CATEGORY_ID }, 'restaurantId'],
  ])('refuse %j', async (body, property) => {
    expect(await invalidProperties(CreateProductDto, body)).toEqual([property]);
  });

  it('exige catégorie, nom et prix', async () => {
    expect((await invalidProperties(CreateProductDto, {})).sort()).toEqual([
      'categoryId',
      'name',
      'priceCents',
    ]);
  });
});

describe('UpdateProductDto', () => {
  it.each([
    [{ isAvailable: false }],
    [{ categoryId: CATEGORY_ID }],
    [{ description: null, imageUrl: null }],
    [{ allergens: [] }],
  ])('accepte la modification partielle %j', async (body) => {
    expect(await invalidProperties(UpdateProductDto, body)).toEqual([]);
  });

  it.each([
    [{ name: null }, 'name'],
    [{ priceCents: null }, 'priceCents'],
    [{ isAvailable: null }, 'isAvailable'],
    [{ allergens: null }, 'allergens'],
  ])('refuse %j', async (body, property) => {
    expect(await invalidProperties(UpdateProductDto, body)).toEqual([property]);
  });
});
