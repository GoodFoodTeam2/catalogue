import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateCategoryDto } from './create-category.dto';
import { UpdateCategoryDto } from './update-category.dto';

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

describe('CreateCategoryDto', () => {
  it('accepte un nom seul', async () => {
    expect(
      await invalidProperties(CreateCategoryDto, { name: 'Entrées' }),
    ).toEqual([]);
  });

  it.each([
    [{}, 'name'],
    [{ name: '   ' }, 'name'],
    [{ name: 'a'.repeat(101) }, 'name'],
    [{ name: 'Entrées', isActive: 'oui' }, 'isActive'],
    [{ name: 'Entrées', restaurantId: 'x' }, 'restaurantId'],
  ])('refuse %j', async (body, property) => {
    expect(await invalidProperties(CreateCategoryDto, body)).toEqual([
      property,
    ]);
  });
});

describe('UpdateCategoryDto', () => {
  it('accepte une modification partielle', async () => {
    expect(
      await invalidProperties(UpdateCategoryDto, { isActive: false }),
    ).toEqual([]);
  });

  it('accepte d’effacer la description', async () => {
    expect(
      await invalidProperties(UpdateCategoryDto, { description: null }),
    ).toEqual([]);
  });

  it.each([
    [{ name: null }, 'name'],
    [{ name: '' }, 'name'],
    [{ isActive: null }, 'isActive'],
  ])('refuse %j', async (body, property) => {
    expect(await invalidProperties(UpdateCategoryDto, body)).toEqual([
      property,
    ]);
  });
});
