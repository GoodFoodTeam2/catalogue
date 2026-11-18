import {
  InvalidSuppliersCsvError,
  parseSuppliersCsv,
} from './suppliers-csv.parser';

const HEADER = 'name;contactName;email;phone;notes';

describe('parseSuppliersCsv', () => {
  it('lit les fournisseurs et ignore les cellules vides', () => {
    const result = parseSuppliersCsv(
      [
        HEADER,
        'Boulangerie Martin;Jeanne Martin;contact@martin.fr;+33561000000;Le matin',
        'Primeur du marché;;;;',
      ].join('\n'),
    );

    expect(result.errors).toEqual([]);
    expect(result.rows).toEqual([
      {
        line: 2,
        supplier: {
          name: 'Boulangerie Martin',
          contactName: 'Jeanne Martin',
          email: 'contact@martin.fr',
          phone: '+33561000000',
          notes: 'Le matin',
        },
      },
      { line: 3, supplier: { name: 'Primeur du marché' } },
    ]);
  });

  it('accepte un en-tête réduit, un BOM et des fins de ligne Windows', () => {
    const result = parseSuppliersCsv(
      Buffer.from('﻿name ; email\r\nBoucherie;\r\n', 'utf8'),
    );

    expect(result.errors).toEqual([]);
    expect(result.rows).toEqual([{ line: 2, supplier: { name: 'Boucherie' } }]);
  });

  it('signale les lignes invalides avec leur numéro', () => {
    const result = parseSuppliersCsv(
      [
        HEADER,
        'Boulangerie;;pas-un-email;;',
        '',
        ';Sans nom;;;',
        'Fromager;;;05 61 00 00 00;',
      ].join('\n'),
    );

    expect(result.rows).toEqual([]);
    expect(result.errors.map((error) => error.line)).toEqual([2, 4, 5]);
    expect(result.errors[2].errors).toEqual([
      'phone doit être au format E.164 (+33199001234)',
    ]);
  });

  it('signale un nom en double dans le fichier', () => {
    const result = parseSuppliersCsv(
      [HEADER, 'Boulangerie;;;;', 'Primeur;;;;', 'Boulangerie;;;;'].join('\n'),
    );

    expect(result.rows.map((row) => row.line)).toEqual([2, 3]);
    expect(result.errors).toEqual([
      { line: 4, errors: ['name « Boulangerie » déjà présent ligne 2'] },
    ]);
  });

  it('refuse une colonne inconnue', () => {
    const result = parseSuppliersCsv('name;siret\nBoulangerie;123\n');

    expect(result.errors).toEqual([
      { line: 2, errors: ['property siret should not exist'] },
    ]);
  });

  it.each([
    ['un fichier vide', ''],
    ['un en-tête seul', `${HEADER}\n`],
    ['un en-tête sans colonne name', 'nom;email\nBoulangerie;\n'],
    ['un nombre de colonnes incohérent', `${HEADER}\nBoulangerie;;\n`],
  ])('refuse %s', (_, content) => {
    expect(() => parseSuppliersCsv(content)).toThrow(InvalidSuppliersCsvError);
  });
});
