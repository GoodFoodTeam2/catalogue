import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateIngredientDto } from './create-ingredient.dto';
import { UpdateIngredientDto } from './update-ingredient.dto';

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

describe('CreateIngredientDto', () => {
  it('accepte un nom et un stock', async () => {
    expect(
      await invalidProperties(CreateIngredientDto, {
        name: 'Pain brioché',
        stockQuantity: 0,
      }),
    ).toEqual([]);
  });

  it.each([
    [{ stockQuantity: 10 }, 'name'],
    [{ name: '   ', stockQuantity: 10 }, 'name'],
    [{ name: 'a'.repeat(151), stockQuantity: 10 }, 'name'],
    [{ name: 'Pain' }, 'stockQuantity'],
    [{ name: 'Pain', stockQuantity: -1 }, 'stockQuantity'],
    [{ name: 'Pain', stockQuantity: 2.5 }, 'stockQuantity'],
    [{ name: 'Pain', stockQuantity: '10' }, 'stockQuantity'],
    [{ name: 'Pain', stockQuantity: 1_000_001 }, 'stockQuantity'],
    [{ name: 'Pain', stockQuantity: 10, unit: 'kg' }, 'unit'],
  ])('refuse %j (%s)', async (body, property) => {
    expect(await invalidProperties(CreateIngredientDto, body)).toContain(
      property,
    );
  });
});

describe('UpdateIngredientDto', () => {
  it.each([[{}], [{ stockQuantity: 3 }], [{ name: 'Cheddar' }]])(
    'accepte %j',
    async (body) => {
      expect(await invalidProperties(UpdateIngredientDto, body)).toEqual([]);
    },
  );

  it.each([
    [{ name: null }, 'name'],
    [{ name: '' }, 'name'],
    [{ stockQuantity: null }, 'stockQuantity'],
    [{ stockQuantity: -3 }, 'stockQuantity'],
  ])('refuse %j (%s)', async (body, property) => {
    expect(await invalidProperties(UpdateIngredientDto, body)).toContain(
      property,
    );
  });
});
