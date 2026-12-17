import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate, ValidationError } from 'class-validator';
import { WriteOptionDto } from './write-option.dto';

const CHOICE_ID = '01a181e3-dd30-7db8-8a61-f34334033828';

function flatten(errors: ValidationError[], prefix = ''): string[] {
  return errors.flatMap((error) => {
    const path = prefix ? `${prefix}.${error.property}` : error.property;
    return error.children?.length ? flatten(error.children, path) : [path];
  });
}

async function invalidPaths(body: Record<string, unknown>): Promise<string[]> {
  const errors = await validate(plainToInstance(WriteOptionDto, body), {
    whitelist: true,
    forbidNonWhitelisted: true,
  });
  return flatten(errors);
}

const validOption = {
  label: 'Suppléments',
  minSelections: 0,
  maxSelections: 3,
  choices: [{ label: 'Bacon', priceDeltaCents: 150 }],
};

describe('WriteOptionDto', () => {
  it('accepte une option avec un choix', async () => {
    expect(await invalidPaths(validOption)).toEqual([]);
  });

  it('accepte des choix avec ou sans id', async () => {
    expect(
      await invalidPaths({
        ...validOption,
        description: null,
        choices: [
          { id: CHOICE_ID, label: 'Bacon', isAvailable: false },
          { label: 'Cheddar' },
        ],
      }),
    ).toEqual([]);
  });

  it.each([
    [{ ...validOption, choices: [] }, 'choices'],
    [{ ...validOption, choices: undefined }, 'choices'],
    [{ ...validOption, label: '' }, 'label'],
    [{ ...validOption, minSelections: -1 }, 'minSelections'],
    [{ ...validOption, maxSelections: 0 }, 'maxSelections'],
    [{ ...validOption, choices: [{ label: '' }] }, 'choices.0.label'],
    [
      { ...validOption, choices: [{ label: 'Bacon', priceDeltaCents: -10 }] },
      'choices.0.priceDeltaCents',
    ],
    [
      { ...validOption, choices: [{ id: 'x', label: 'Bacon' }] },
      'choices.0.id',
    ],
    [
      { ...validOption, choices: [{ label: 'Bacon', extra: true }] },
      'choices.0.extra',
    ],
  ])('refuse %j', async (body, path) => {
    expect(await invalidPaths(body)).toEqual([path]);
  });
});
