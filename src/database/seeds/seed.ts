import { EntityManager } from 'typeorm';
import { Allergen } from '../../allergens/entities/allergen.entity';
import { MenuCategory } from '../../categories/entities/menu-category.entity';
import { CuisineType } from '../../cuisine-types/entities/cuisine-type.entity';
import { Ingredient } from '../../ingredients/entities/ingredient.entity';
import { City } from '../../geography/entities/city.entity';
import { Country } from '../../geography/entities/country.entity';
import { Product } from '../../products/entities/product.entity';
import { OpeningHour } from '../../restaurants/entities/opening-hour.entity';
import { Restaurant } from '../../restaurants/entities/restaurant.entity';
import { Supplier } from '../../suppliers/entities/supplier.entity';
import dataSource from '../data-source';
import { SEED_CUISINE_TYPES } from './data/cuisine-types';
import { SEED_CITIES, SEED_COUNTRIES } from './data/geography';
import { SEED_MENUS, SeedMenuCategory } from './data/menus';
import { SEED_RESTAURANTS, SeedRestaurant } from './data/restaurants';
import { SEED_SUPPLIERS, SeedSupplier } from './data/suppliers';

/**
 * Tables vidées avant le seed. `allergens` n'en fait pas partie :
 * c'est une table de référence remplie par migration.
 */
const SEEDED_TABLES = [
  'product_ingredients',
  'ingredients',
  'product_suppliers',
  'suppliers',
  'option_choices',
  'product_options',
  'product_allergens',
  'products',
  'menu_categories',
  'restaurant_cuisine_types',
  'opening_hours',
  'restaurants',
  'cuisine_types',
  'cities',
  'countries',
];

function byKey<T, K>(items: T[], key: (item: T) => K): Map<K, T> {
  return new Map(items.map((item) => [key(item), item]));
}

function getOrFail<K, V>(map: Map<K, V>, key: K, label: string): V {
  const value = map.get(key);
  if (value === undefined) {
    throw new Error(`${label} introuvable : ${String(key)}`);
  }
  return value;
}

async function seedMenu(
  manager: EntityManager,
  restaurant: Restaurant,
  menu: SeedMenuCategory[],
  allergensByCode: Map<string, Allergen>,
  suppliersByCategory: Map<string, Supplier[]>,
  ingredientsByProduct: Map<string, Ingredient[]>,
): Promise<number> {
  let productCount = 0;

  for (const seedCategory of menu) {
    const category = await manager.save(
      manager.create(MenuCategory, {
        restaurantId: restaurant.id,
        name: seedCategory.name,
        description: seedCategory.description ?? null,
      }),
    );

    const products = seedCategory.products.map((seedProduct) =>
      manager.create(Product, {
        categoryId: category.id,
        name: seedProduct.name,
        description: seedProduct.description,
        priceCents: seedProduct.priceCents,
        isVegetarian: seedProduct.isVegetarian ?? false,
        isAvailable: seedProduct.isAvailable ?? true,
        allergens: seedProduct.allergens.map((code) =>
          getOrFail(allergensByCode, code, 'Allergène'),
        ),
        suppliers: suppliersByCategory.get(seedCategory.name) ?? [],
        ingredients: ingredientsByProduct.get(seedProduct.name) ?? [],
        options: (seedProduct.options ?? []).map((option) => ({
          label: option.label,
          description: option.description ?? null,
          minSelections: option.minSelections,
          maxSelections: option.maxSelections,
          choices: option.choices.map((choice) => ({
            label: choice.label,
            priceDeltaCents: choice.priceDeltaCents ?? 0,
            isAvailable: choice.isAvailable ?? true,
          })),
        })),
      }),
    );
    await manager.save(products);
    productCount += products.length;
  }

  return productCount;
}

interface SeededSuppliers {
  suppliersByCategory: Map<string, Supplier[]>;
  ingredientsByProduct: Map<string, Ingredient[]>;
  ingredientCount: number;
}

async function seedSuppliers(
  manager: EntityManager,
  restaurant: Restaurant,
  seedSuppliers: SeedSupplier[],
  menu: SeedMenuCategory[],
): Promise<SeededSuppliers> {
  const categoryNames = new Set(menu.map((category) => category.name));
  const productNames = new Set(
    menu.flatMap((category) =>
      category.products.map((product) => product.name),
    ),
  );
  const suppliersByCategory = new Map<string, Supplier[]>();
  const ingredientsByProduct = new Map<string, Ingredient[]>();
  let ingredientCount = 0;

  for (const seedSupplier of seedSuppliers) {
    const supplier = await manager.save(
      manager.create(Supplier, {
        restaurantId: restaurant.id,
        name: seedSupplier.name,
        contactName: seedSupplier.contactName ?? null,
        email: seedSupplier.email ?? null,
        phone: seedSupplier.phone ?? null,
        notes: seedSupplier.notes ?? null,
      }),
    );
    for (const categoryName of seedSupplier.categories) {
      if (!categoryNames.has(categoryName)) {
        throw new Error(
          `Catégorie introuvable pour ${supplier.name} : ${categoryName}`,
        );
      }
      suppliersByCategory.set(categoryName, [
        ...(suppliersByCategory.get(categoryName) ?? []),
        supplier,
      ]);
    }

    for (const seedIngredient of seedSupplier.ingredients ?? []) {
      const ingredient = await manager.save(
        manager.create(Ingredient, {
          supplierId: supplier.id,
          name: seedIngredient.name,
          stockQuantity: seedIngredient.stockQuantity,
        }),
      );
      ingredientCount += 1;
      for (const productName of seedIngredient.products) {
        if (!productNames.has(productName)) {
          throw new Error(
            `Produit introuvable pour ${ingredient.name} : ${productName}`,
          );
        }
        ingredientsByProduct.set(productName, [
          ...(ingredientsByProduct.get(productName) ?? []),
          ingredient,
        ]);
      }
    }
  }

  return { suppliersByCategory, ingredientsByProduct, ingredientCount };
}

function toOpeningHours(seed: SeedRestaurant): Partial<OpeningHour>[] {
  return seed.openingHours.flatMap((slot) =>
    slot.days.map((dayOfWeek) => ({
      dayOfWeek,
      opensAt: slot.opensAt,
      closesAt: slot.closesAt,
    })),
  );
}

async function seed(): Promise<void> {
  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'Le seed de développement ne doit pas tourner en production',
    );
  }

  await dataSource.initialize();
  await dataSource.runMigrations();

  await dataSource.transaction(async (manager) => {
    // Le seed réinitialise toutes les données de la carte (sauf les allergènes)
    await manager.query(`TRUNCATE TABLE ${SEEDED_TABLES.join(', ')} CASCADE`);

    const allergensByCode = byKey(
      await manager.find(Allergen),
      (allergen) => allergen.code as string,
    );

    const countries = await manager.save(
      SEED_COUNTRIES.map((country) => manager.create(Country, country)),
    );
    const countriesByIso = byKey(countries, (country) => country.isoCode);

    const cities = await manager.save(
      SEED_CITIES.map((city) =>
        manager.create(City, {
          name: city.name,
          timezone: city.timezone,
          countryId: getOrFail(countriesByIso, city.countryIsoCode, 'Pays').id,
        }),
      ),
    );
    const citiesByName = byKey(cities, (city) => city.name);

    const cuisineTypes = await manager.save(
      SEED_CUISINE_TYPES.map((type) => manager.create(CuisineType, type)),
    );
    const cuisineTypesBySlug = byKey(cuisineTypes, (type) => type.slug);

    for (const seedRestaurant of SEED_RESTAURANTS) {
      const restaurant = await manager.save(
        manager.create(Restaurant, {
          id: seedRestaurant.id,
          ownerUserId: seedRestaurant.ownerUserId,
          cityId: getOrFail(citiesByName, seedRestaurant.cityName, 'Ville').id,
          name: seedRestaurant.name,
          slug: seedRestaurant.slug,
          description: seedRestaurant.description,
          phone: seedRestaurant.phone,
          email: `contact@${seedRestaurant.slug}.example`,
          addressLine1: seedRestaurant.addressLine1,
          addressLine2: null,
          postalCode: seedRestaurant.postalCode,
          latitude: seedRestaurant.latitude,
          longitude: seedRestaurant.longitude,
          logoUrl: null,
          coverImageUrl: null,
          priceRange: seedRestaurant.priceRange,
          deliveryFeeCents: seedRestaurant.deliveryFeeCents,
          minimumOrderCents: seedRestaurant.minimumOrderCents,
          preparationMinutes: seedRestaurant.preparationMinutes,
          cuisineTypes: seedRestaurant.cuisineTypeSlugs.map((slug) =>
            getOrFail(cuisineTypesBySlug, slug, 'Type de cuisine'),
          ),
        }),
      );

      await manager.save(
        toOpeningHours(seedRestaurant).map((slot) =>
          manager.create(OpeningHour, { ...slot, restaurantId: restaurant.id }),
        ),
      );

      const menu = SEED_MENUS[seedRestaurant.slug];
      if (!menu) {
        throw new Error(`Carte introuvable : ${seedRestaurant.slug}`);
      }
      const seedRestaurantSuppliers = SEED_SUPPLIERS[seedRestaurant.slug] ?? [];
      const { suppliersByCategory, ingredientsByProduct, ingredientCount } =
        await seedSuppliers(manager, restaurant, seedRestaurantSuppliers, menu);
      const productCount = await seedMenu(
        manager,
        restaurant,
        menu,
        allergensByCode,
        suppliersByCategory,
        ingredientsByProduct,
      );

      console.log(
        `${restaurant.name} : ${productCount} produits, ${seedRestaurantSuppliers.length} fournisseurs, ${ingredientCount} ingrédients`,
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
