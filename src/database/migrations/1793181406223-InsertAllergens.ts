import { MigrationInterface, QueryRunner } from 'typeorm';
import {
  ALLERGEN_NAMES,
  AllergenCode,
} from '../../allergens/allergen-code.enum';
import { uuidv7 } from '../../common/uuid-v7';

/**
 * Données de référence : les 14 allergènes réglementaires (UE n° 1169/2011).
 * Nécessaires dans tous les environnements, d'où une migration plutôt que le seed.
 */
export class InsertAllergens1793181406223 implements MigrationInterface {
  name = 'InsertAllergens1793181406223';

  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const code of Object.values(AllergenCode)) {
      await queryRunner.query(
        `INSERT INTO "allergens" ("id", "code", "name") VALUES ($1, $2, $3)`,
        [uuidv7(), code, ALLERGEN_NAMES[code]],
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DELETE FROM "allergens"`);
  }
}
