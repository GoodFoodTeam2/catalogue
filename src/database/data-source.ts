import { DataSource } from 'typeorm';
import { buildDataSourceOptions } from './database.config';

// Hors Docker, les variables viennent du fichier .env (absent dans le conteneur)
try {
  process.loadEnvFile();
} catch {
  // pas de .env : on utilise l'environnement existant
}

/** DataSource utilisée par la CLI TypeORM (migrations) et par le seed. */
export default new DataSource(buildDataSourceOptions());
