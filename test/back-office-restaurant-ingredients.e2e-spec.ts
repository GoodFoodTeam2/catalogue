import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { DataSource, Like } from 'typeorm';
import { UserRole } from '../src/auth/user-role.enum';
import { SEED_RESTAURANTS } from '../src/database/seeds/data/restaurants';
import { RestaurantIngredientResponseDto } from '../src/ingredients/dto/restaurant-ingredient-response.dto';
import { SupplierResponseDto } from '../src/suppliers/dto/supplier-response.dto';
import { Supplier } from '../src/suppliers/entities/supplier.entity';
import { bearer, signTestToken, useTestAuthKeys } from './utils/auth-tokens';
import { createTestApp } from './utils/create-test-app';

const seedRestaurant = (slug: string) =>
  SEED_RESTAURANTS.find((restaurant) => restaurant.slug === slug)!;
const flagey = seedRestaurant('brasserie-flagey');
const sakura = seedRestaurant('sakura-liege');

const TEST_PREFIX = 'E2E stock';
const ownerToken = bearer(
  signTestToken({ sub: flagey.ownerUserId, role: UserRole.FRANCHISEE }),
);
const otherOwnerToken = bearer(
  signTestToken({ sub: sakura.ownerUserId, role: UserRole.FRANCHISEE }),
);

describe('Ingrédients du restaurant et alertes de stock (e2e)', () => {
  let app: INestApplication<App>;
  const url = `/v1/back-office/restaurants/${flagey.id}/ingredients`;
  const suppliersUrl = `/v1/back-office/restaurants/${flagey.id}/suppliers`;
  const sakuraSuppliersUrl = `/v1/back-office/restaurants/${sakura.id}/suppliers`;
  let supplierA: SupplierResponseDto;
  let supplierB: SupplierResponseDto;

  const server = () => app.getHttpServer();

  async function createSupplier(
    name: string,
    suppliersPath = suppliersUrl,
    token = ownerToken,
  ): Promise<SupplierResponseDto> {
    const response = await request(server())
      .post(suppliersPath)
      .set('Authorization', token)
      .send({ name: `${TEST_PREFIX} ${name}` })
      .expect(201);
    return response.body as SupplierResponseDto;
  }

  async function createIngredient(
    supplierId: string,
    name: string,
    stockQuantity: number,
    suppliersPath = suppliersUrl,
    token = ownerToken,
  ): Promise<void> {
    await request(server())
      .post(`${suppliersPath}/${supplierId}/ingredients`)
      .set('Authorization', token)
      .send({ name: `${TEST_PREFIX} ${name}`, stockQuantity })
      .expect(201);
  }

  async function listIngredients(
    query = '',
  ): Promise<RestaurantIngredientResponseDto[]> {
    const response = await request(server())
      .get(`${url}${query}`)
      .set('Authorization', ownerToken)
      .expect(200);
    return (response.body as RestaurantIngredientResponseDto[]).filter(
      (ingredient) => ingredient.name.startsWith(TEST_PREFIX),
    );
  }

  beforeAll(async () => {
    useTestAuthKeys();
    app = await createTestApp();

    supplierA = await createSupplier('A');
    supplierB = await createSupplier('B');
    await createIngredient(supplierA.id, 'Bière', 40);
    await createIngredient(supplierA.id, 'Frites', 3);
    await createIngredient(supplierB.id, 'Carbonnade', 0);
    await createIngredient(supplierB.id, 'Waterzooi', 5);
    await createIngredient(supplierB.id, 'Chicons', 1);

    const sakuraSupplier = await createSupplier(
      'Sakura',
      sakuraSuppliersUrl,
      otherOwnerToken,
    );
    await createIngredient(
      sakuraSupplier.id,
      'Riz',
      0,
      sakuraSuppliersUrl,
      otherOwnerToken,
    );
  });

  afterAll(async () => {
    await app
      .get(DataSource)
      .getRepository(Supplier)
      .delete({ name: Like(`${TEST_PREFIX}%`) });
    await app.close();
  });

  it('liste les ingrédients du restaurant avec leur fournisseur, triés par nom', async () => {
    const ingredients = await listIngredients();

    expect(ingredients.map((ingredient) => ingredient.name)).toEqual(
      ['Bière', 'Carbonnade', 'Chicons', 'Frites', 'Waterzooi'].map(
        (name) => `${TEST_PREFIX} ${name}`,
      ),
    );
    expect(ingredients[1]).toEqual({
      id: expect.any(String) as string,
      name: `${TEST_PREFIX} Carbonnade`,
      stockQuantity: 0,
      stockStatus: 'out_of_stock',
      supplier: { id: supplierB.id, name: supplierB.name },
    });
  });

  it('avec lowStock=true, ne garde que les stocks bas, du plus faible au plus élevé', async () => {
    const ingredients = await listIngredients('?lowStock=true');

    expect(
      ingredients.map(({ name, stockQuantity, stockStatus }) => [
        name,
        stockQuantity,
        stockStatus,
      ]),
    ).toEqual([
      [`${TEST_PREFIX} Carbonnade`, 0, 'out_of_stock'],
      [`${TEST_PREFIX} Chicons`, 1, 'low'],
      [`${TEST_PREFIX} Frites`, 3, 'low'],
    ]);
  });

  it('avec lowStock=false, renvoie tous les ingrédients', async () => {
    expect(await listIngredients('?lowStock=false')).toHaveLength(5);
  });

  it('refuse une valeur de lowStock invalide (400)', async () => {
    await request(server())
      .get(`${url}?lowStock=oui`)
      .set('Authorization', ownerToken)
      .expect(400);
  });

  it('refuse un franchisé sur le restaurant d’un autre (403)', async () => {
    await request(server())
      .get(url)
      .set('Authorization', otherOwnerToken)
      .expect(403);
  });
});
