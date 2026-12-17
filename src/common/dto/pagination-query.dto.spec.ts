import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { PaginationQueryDto } from './pagination-query.dto';

async function invalidProperties(
  query: Record<string, unknown>,
): Promise<string[]> {
  const errors = await validate(plainToInstance(PaginationQueryDto, query), {
    whitelist: true,
    forbidNonWhitelisted: true,
  });
  return errors.map((error) => error.property);
}

describe('PaginationQueryDto', () => {
  it.each([[{}], [{ page: '1' }], [{ page: '3', limit: '100' }]])(
    'accepte %j',
    async (query) => {
      expect(await invalidProperties(query)).toEqual([]);
    },
  );

  it.each([
    [{ page: '0' }, 'page'],
    [{ page: '1.5' }, 'page'],
    [{ page: 'abc' }, 'page'],
    [{ limit: '0' }, 'limit'],
    [{ limit: '101' }, 'limit'],
    [{ offset: '5' }, 'offset'],
  ])('refuse %j', async (query, property) => {
    expect(await invalidProperties(query)).toEqual([property]);
  });
});
