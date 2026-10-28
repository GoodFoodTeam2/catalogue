import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Extension `pg_trgm` : recherche de produits tolérante aux fautes de frappe
 * (« tiramissu » trouve « Tiramisu »), par similarité de trigrammes.
 */
export class EnablePgTrgm1793194920173 implements MigrationInterface {
  name = 'EnablePgTrgm1793194920173';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pg_trgm"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP EXTENSION IF EXISTS "pg_trgm"`);
  }
}
