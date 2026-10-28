import { In } from 'typeorm';
import { Category } from '../../categories/entities/category.entity';
import { Product } from '../../products/entities/product.entity';
import dataSource from '../data-source';
import {
  BASE_CATEGORIES,
  BASE_PRODUCTS,
  MENU_VARIANTS,
  SeedProduct,
} from './data/menus';
import { SEED_RESTAURANTS } from './data/restaurants';

/** Arrondi aux 10 centimes, comme sur une vraie carte. */
function localPrice(priceCents: number, factor: number): number {
  return Math.round((priceCents * factor) / 10) * 10;
}

async function seed(): Promise<void> {
  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'Le seed de développement ne doit pas tourner en production',
    );
  }

  await dataSource.initialize();
  await dataSource.runMigrations();

  const restaurantIds = SEED_RESTAURANTS.map((restaurant) => restaurant.id);

  await dataSource.transaction(async (manager) => {
    // Idempotent : on remplace uniquement les données des restaurants de seed
    await manager.delete(Product, { restaurantId: In(restaurantIds) });
    await manager.delete(Category, { restaurantId: In(restaurantIds) });

    for (const restaurant of SEED_RESTAURANTS) {
      const variant = MENU_VARIANTS[restaurant.id];

      const categories = await manager.save(
        BASE_CATEGORIES.map((category, index) =>
          manager.create(Category, {
            restaurantId: restaurant.id,
            name: category.name,
            description: category.description,
            position: index + 1,
          }),
        ),
      );
      const categoryIdByKey = new Map(
        BASE_CATEGORIES.map((category, index) => [
          category.key,
          categories[index].id,
        ]),
      );

      const toProduct = (product: SeedProduct, priceCents: number) =>
        manager.create(Product, {
          restaurantId: restaurant.id,
          categoryId: categoryIdByKey.get(product.category),
          name: product.name,
          description: product.description,
          priceCents,
          allergens: product.allergens,
          isVegetarian: product.isVegetarian,
          isAvailable: !variant.unavailable.includes(product.key),
          imageUrl: null,
        });

      const products = [
        ...BASE_PRODUCTS.filter(
          (product) => !variant.excluded.includes(product.key),
        ).map((product) =>
          toProduct(
            product,
            localPrice(product.priceCents, restaurant.priceFactor),
          ),
        ),
        ...variant.specialties.map((product) =>
          toProduct(product, product.priceCents),
        ),
      ];
      await manager.save(products);

      console.log(
        `${restaurant.label} : ${categories.length} catégories, ${products.length} produits`,
      );
    }
  });

  await dataSource.destroy();
}

seed().catch(async (error: unknown) => {
  console.error('Échec du seed :', error);
  if (dataSource.isInitialized) {
    await dataSource.destroy();
  }
  process.exit(1);
});
