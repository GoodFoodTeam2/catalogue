import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { FindProductsQueryDto } from './find-products-query.dto';

/** Reproduit la conversion + validation du ValidationPipe sur une query string. */
async function parse(query: Record<string, unknown>) {
  const dto = plainToInstance(FindProductsQueryDto, query);
  const errors = await validate(dto, {
    whitelist: true,
    forbidNonWhitelisted: true,
  });
  return { dto, errors };
}

describe('FindProductsQueryDto', () => {
  it('accepte une requête sans recherche', async () => {
    const { errors } = await parse({});

    expect(errors).toHaveLength(0);
  });

  it('nettoie la recherche', async () => {
    const { dto, errors } = await parse({ search: '  burger  ' });

    expect(errors).toHaveLength(0);
    expect(dto.search).toBe('burger');
  });

  it('impose 2 caractères minimum', async () => {
    const { errors } = await parse({ search: ' a ' });

    expect(errors.map((error) => error.property)).toEqual(['search']);
  });

  it('impose 100 caractères maximum', async () => {
    const { errors } = await parse({ search: 'a'.repeat(101) });

    expect(errors.map((error) => error.property)).toEqual(['search']);
  });

  it.each(['vegetarian', 'available', 'excludeAllergens', 'categoryId'])(
    'refuse le paramètre %s, qui n’existe pas',
    async (parameter) => {
      const { errors } = await parse({ [parameter]: 'true' });

      expect(errors.map((error) => error.property)).toEqual([parameter]);
    },
  );
});
