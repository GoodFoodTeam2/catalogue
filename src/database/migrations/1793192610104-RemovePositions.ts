import { MigrationInterface, QueryRunner } from 'typeorm';

export class RemovePositions1793192610104 implements MigrationInterface {
  name = 'RemovePositions1793192610104';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "options" DROP COLUMN "position"`);
    await queryRunner.query(
      `ALTER TABLE "option_groups" DROP COLUMN "position"`,
    );
    await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "position"`);
    await queryRunner.query(
      `ALTER TABLE "menu_categories" DROP COLUMN "position"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "menu_categories" ADD "position" integer NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "products" ADD "position" integer NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "option_groups" ADD "position" integer NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE "options" ADD "position" integer NOT NULL DEFAULT '0'`,
    );
  }
}
