import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { SetProductIngredientsDto } from './set-product-ingredients.dto';

async function invalidProperties(
  body: Record<string, unknown>,
): Promise<string[]> {
  const errors = await validate(
    plainToInstance(SetProductIngredientsDto, body),
    { whitelist: true, forbidNonWhitelisted: true },
  );
  return errors.map((error) => error.property);
}

describe('SetProductIngredientsDto', () => {
  const ingredientId = '019a0000-0000-7000-8000-000000000001';

  it.each([[[]], [[ingredientId]]])('accepte %j', async (ingredientIds) => {
    expect(await invalidProperties({ ingredientIds })).toEqual([]);
  });

  it.each([
    [{}],
    [{ ingredientIds: ingredientId }],
    [{ ingredientIds: ['pas-un-uuid'] }],
    [{ ingredientIds: [ingredientId, ingredientId] }],
  ])('refuse %j', async (body) => {
    expect(await invalidProperties(body)).toEqual(['ingredientIds']);
  });
});
