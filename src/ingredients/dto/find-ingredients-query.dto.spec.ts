import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { FindIngredientsQueryDto } from './find-ingredients-query.dto';

async function parse(query: Record<string, unknown>) {
  const dto = plainToInstance(FindIngredientsQueryDto, query);
  const errors = await validate(dto, {
    whitelist: true,
    forbidNonWhitelisted: true,
  });
  return { dto, properties: errors.map((error) => error.property) };
}

describe('FindIngredientsQueryDto', () => {
  it.each([
    [{}, undefined],
    [{ lowStock: 'true' }, true],
    [{ lowStock: 'false' }, false],
  ])('accepte %j', async (query, lowStock) => {
    const { dto, properties } = await parse(query);

    expect(properties).toEqual([]);
    expect(dto.lowStock).toBe(lowStock);
  });

  it.each([[{ lowStock: 'oui' }], [{ lowStock: '1' }], [{ stock: 'low' }]])(
    'refuse %j',
    async (query) => {
      expect((await parse(query)).properties).not.toEqual([]);
    },
  );
});
