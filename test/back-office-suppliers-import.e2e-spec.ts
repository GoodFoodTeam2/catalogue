import { INestApplication } from '@nestjs/common';
import { readFileSync } from 'fs';
import { join } from 'path';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { DataSource, In, Like } from 'typeorm';
import { UserRole } from '../src/auth/user-role.enum';
import { SEED_RESTAURANTS } from '../src/database/seeds/data/restaurants';
import { Supplier } from '../src/suppliers/entities/supplier.entity';
import { bearer, signTestToken, useTestAuthKeys } from './utils/auth-tokens';
import { createTestApp } from './utils/create-test-app';

const seedRestaurant = (slug: string) =>
  SEED_RESTAURANTS.find((restaurant) => restaurant.slug === slug)!;
const smash = seedRestaurant('smash-capitole');
const sakura = seedRestaurant('sakura-liege');

const TEST_PREFIX = 'E2E import';
const HEADER = 'name;contactName;email;phone;notes';
const ownerToken = bearer(
  signTestToken({ sub: smash.ownerUserId, role: UserRole.FRANCHISEE }),
);
const otherOwnerToken = bearer(
  signTestToken({ sub: sakura.ownerUserId, role: UserRole.FRANCHISEE }),
);

interface ImportErrorBody {
  message: string;
  errors: { line: number; errors: string[] }[];
}

describe('Import CSV des fournisseurs (e2e)', () => {
  let app: INestApplication<App>;
  const url = `/v1/back-office/restaurants/${smash.id}/suppliers/import`;
  const exampleCsv = readFileSync(
    join(__dirname, '..', 'docs', 'examples', 'suppliers.csv'),
  );
  const exampleNames = exampleCsv
    .toString('utf8')
    .split('\n')
    .slice(1)
    .filter((line) => line.trim() !== '')
    .map((line) => line.split(';')[0]);

  beforeAll(async () => {
    useTestAuthKeys();
    app = await createTestApp();
  });

  afterAll(async () => {
    const suppliers = app.get(DataSource).getRepository(Supplier);
    await suppliers.delete({ name: Like(`${TEST_PREFIX}%`) });
    await suppliers.delete({ restaurantId: smash.id, name: In(exampleNames) });
    await app.close();
  });

  const server = () => app.getHttpServer();
  const csv = (...lines: string[]) => Buffer.from(lines.join('\n'), 'utf8');

  function importCsv(content: Buffer, filename = 'fournisseurs.csv') {
    return request(server())
      .post(url)
      .set('Authorization', ownerToken)
      .attach('file', content, filename);
  }

  async function supplierNames(): Promise<string[]> {
    const suppliers = await app
      .get(DataSource)
      .getRepository(Supplier)
      .find({ where: { restaurantId: smash.id } });
    return suppliers.map((supplier) => supplier.name);
  }

  it('importe le fichier d’exemple de la documentation', async () => {
    const response = await importCsv(exampleCsv, 'suppliers.csv').expect(201);

    expect(response.body).toEqual({ created: exampleNames.length });
    expect(await supplierNames()).toEqual(expect.arrayContaining(exampleNames));
  });

  it('crée les fournisseurs avec leurs coordonnées', async () => {
    await importCsv(
      csv(
        HEADER,
        `${TEST_PREFIX} complet;Jeanne Martin;contact@martin.fr;+33561000000;Le matin`,
        `${TEST_PREFIX} minimal;;;;`,
      ),
    ).expect(201);

    const response = await request(server())
      .get(`/v1/back-office/restaurants/${smash.id}/suppliers`)
      .set('Authorization', ownerToken)
      .expect(200);
    expect(response.body).toEqual(
      expect.arrayContaining([
        {
          id: expect.any(String) as string,
          name: `${TEST_PREFIX} complet`,
          contactName: 'Jeanne Martin',
          email: 'contact@martin.fr',
          phone: '+33561000000',
          notes: 'Le matin',
        },
        {
          id: expect.any(String) as string,
          name: `${TEST_PREFIX} minimal`,
          contactName: null,
          email: null,
          phone: null,
          notes: null,
        },
      ]),
    );
  });

  it('ne crée rien si une ligne est invalide et liste les erreurs', async () => {
    await importCsv(csv(HEADER, `${TEST_PREFIX} existant;;;;`)).expect(201);

    const response = await importCsv(
      csv(
        HEADER,
        `${TEST_PREFIX} valide;;;;`,
        `${TEST_PREFIX} existant;;;;`,
        `${TEST_PREFIX} email;;pas-un-email;;`,
        `${TEST_PREFIX} valide;;;;`,
      ),
    ).expect(400);
    const body = response.body as ImportErrorBody;

    expect(body.errors.map((error) => error.line)).toEqual([3, 4, 5]);
    expect(body.errors[0].errors[0]).toContain('existe déjà');
    expect(await supplierNames()).not.toContain(`${TEST_PREFIX} valide`);
  });

  it('accepte un nom déjà utilisé dans un autre restaurant', async () => {
    await request(server())
      .post(`/v1/back-office/restaurants/${sakura.id}/suppliers`)
      .set('Authorization', otherOwnerToken)
      .send({ name: `${TEST_PREFIX} partagé` })
      .expect(201);

    await importCsv(csv(HEADER, `${TEST_PREFIX} partagé;;;;`)).expect(201);
  });

  it.each([
    ['un en-tête sans colonne name', csv('nom;email', 'Boulangerie;')],
    ['un fichier sans fournisseur', csv(HEADER)],
  ])('refuse %s (400)', async (_, content) => {
    await importCsv(content).expect(400);
  });

  it('refuse un fichier qui n’est pas un CSV (400)', async () => {
    await importCsv(
      csv(HEADER, `${TEST_PREFIX} xlsx;;;;`),
      'fournisseurs.xlsx',
    ).expect(400);
  });

  it('refuse une requête sans fichier (400)', async () => {
    await request(server())
      .post(url)
      .set('Authorization', ownerToken)
      .expect(400);
  });

  it('refuse un fichier de plus de 1 Mo (413)', async () => {
    const lines = Array.from(
      { length: 20_000 },
      (_, index) => `${TEST_PREFIX} volumineux ${index};;;;${'x'.repeat(40)}`,
    );
    await importCsv(csv(HEADER, ...lines)).expect(413);
  });

  it('refuse un franchisé sur le restaurant d’un autre (403)', async () => {
    await request(server())
      .post(url)
      .set('Authorization', otherOwnerToken)
      .attach('file', csv(HEADER, `${TEST_PREFIX} intrus;;;;`), 'f.csv')
      .expect(403);
  });
});
