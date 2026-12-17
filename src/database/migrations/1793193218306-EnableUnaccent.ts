import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Extension `unaccent` : recherche de produits insensible aux accents
 * (« creme brulee » trouve « Crème brûlée »).
 */
export class EnableUnaccent1793193218306 implements MigrationInterface {
  name = 'EnableUnaccent1793193218306';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "unaccent"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP EXTENSION IF EXISTS "unaccent"`);
  }
}
