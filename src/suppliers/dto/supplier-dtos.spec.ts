import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateSupplierDto } from './create-supplier.dto';
import { SetProductSuppliersDto } from './set-product-suppliers.dto';
import { UpdateSupplierDto } from './update-supplier.dto';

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

describe('CreateSupplierDto', () => {
  it('accepte un nom seul', async () => {
    expect(
      await invalidProperties(CreateSupplierDto, { name: 'Boulangerie' }),
    ).toEqual([]);
  });

  it('accepte une fiche complète', async () => {
    expect(
      await invalidProperties(CreateSupplierDto, {
        name: 'Boulangerie Martin',
        contactName: 'Jeanne Martin',
        email: 'contact@boulangerie-martin.fr',
        phone: '+33561000000',
        notes: 'Livraison le matin',
      }),
    ).toEqual([]);
  });

  it.each([
    [{}, 'name'],
    [{ name: '   ' }, 'name'],
    [{ name: 'a'.repeat(151) }, 'name'],
    [{ name: 'Boulangerie', email: 'pas-un-email' }, 'email'],
    [{ name: 'Boulangerie', phone: '05 61 00 00 00' }, 'phone'],
    [{ name: 'Boulangerie', restaurantId: 'x' }, 'restaurantId'],
  ])('refuse %j', async (body, property) => {
    expect(await invalidProperties(CreateSupplierDto, body)).toEqual([
      property,
    ]);
  });
});

describe('UpdateSupplierDto', () => {
  it('accepte une modification partielle', async () => {
    expect(
      await invalidProperties(UpdateSupplierDto, { phone: '+3225000000' }),
    ).toEqual([]);
  });

  it('accepte d’effacer les coordonnées', async () => {
    expect(
      await invalidProperties(UpdateSupplierDto, {
        contactName: null,
        email: null,
        phone: null,
        notes: null,
      }),
    ).toEqual([]);
  });

  it.each([
    [{ name: null }, 'name'],
    [{ name: '' }, 'name'],
    [{ email: 'pas-un-email' }, 'email'],
  ])('refuse %j', async (body, property) => {
    expect(await invalidProperties(UpdateSupplierDto, body)).toEqual([
      property,
    ]);
  });
});

describe('SetProductSuppliersDto', () => {
  const supplierId = '019a0000-0000-7000-8000-000000000001';

  it.each([[[]], [[supplierId]]])('accepte %j', async (supplierIds) => {
    expect(
      await invalidProperties(SetProductSuppliersDto, { supplierIds }),
    ).toEqual([]);
  });

  it.each([
    [{}],
    [{ supplierIds: supplierId }],
    [{ supplierIds: ['pas-un-uuid'] }],
    [{ supplierIds: [supplierId, supplierId] }],
  ])('refuse %j', async (body) => {
    expect(await invalidProperties(SetProductSuppliersDto, body)).toEqual([
      'supplierIds',
    ]);
  });
});
