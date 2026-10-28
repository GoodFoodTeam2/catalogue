import { join } from 'node:path';
import { DataSourceOptions } from 'typeorm';
import { Category } from '../categories/entities/category.entity';
import { Product } from '../products/entities/product.entity';

// .ts avec ts-node (CLI TypeORM, seed), .js une fois compilé dans dist/
const fileExtension = __filename.endsWith('.ts') ? 'ts' : 'js';

/**
 * Configuration PostgreSQL partagée par l'application NestJS, la CLI TypeORM et le seed.
 */
export function buildDataSourceOptions(
  env: NodeJS.ProcessEnv = process.env,
): DataSourceOptions {
  return {
    type: 'postgres',
    host: env.DB_HOST ?? 'localhost',
    port: Number(env.DB_PORT ?? 5432),
    username: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    entities: [Category, Product],
    migrations: [join(__dirname, 'migrations', `*.${fileExtension}`)],
    migrationsRun: env.DB_RUN_MIGRATIONS === 'true',
    // Le schéma évolue uniquement par migrations
    synchronize: false,
  };
}
