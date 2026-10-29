import { MigrationInterface, QueryRunner } from 'typeorm';

export class RenameOptionsToChoices1793280241436 implements MigrationInterface {
  name = 'RenameOptionsToChoices1793280241436';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "option_groups" RENAME TO "product_options"`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_options" RENAME COLUMN "name" TO "label"`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_options" ADD "description" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_options" RENAME CONSTRAINT "CHK_option_groups_min" TO "CHK_product_options_min"`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_options" RENAME CONSTRAINT "CHK_option_groups_max" TO "CHK_product_options_max"`,
    );
    await queryRunner.query(
      `ALTER INDEX "IDX_option_groups_product_id" RENAME TO "IDX_product_options_product_id"`,
    );

    await queryRunner.query(`ALTER TABLE "options" RENAME TO "option_choices"`);
    await queryRunner.query(
      `ALTER TABLE "option_choices" RENAME COLUMN "option_group_id" TO "option_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "option_choices" RENAME COLUMN "name" TO "label"`,
    );
    await queryRunner.query(
      `ALTER TABLE "option_choices" RENAME CONSTRAINT "CHK_options_price_delta" TO "CHK_option_choices_price_delta"`,
    );
    await queryRunner.query(
      `ALTER INDEX "IDX_options_option_group_id" RENAME TO "IDX_option_choices_option_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_options" RENAME CONSTRAINT "FK_2efa9bf7fe54afc69899fb6e009" TO "FK_49677f87ad61a8b2a31f33c8a2c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "option_choices" RENAME CONSTRAINT "FK_1ebcef25833b5bb7e60a84da3d0" TO "FK_54c01f456746943273c565c8931"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "option_choices" RENAME CONSTRAINT "FK_54c01f456746943273c565c8931" TO "FK_1ebcef25833b5bb7e60a84da3d0"`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_options" RENAME CONSTRAINT "FK_49677f87ad61a8b2a31f33c8a2c" TO "FK_2efa9bf7fe54afc69899fb6e009"`,
    );
    await queryRunner.query(
      `ALTER INDEX "IDX_option_choices_option_id" RENAME TO "IDX_options_option_group_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "option_choices" RENAME CONSTRAINT "CHK_option_choices_price_delta" TO "CHK_options_price_delta"`,
    );
    await queryRunner.query(
      `ALTER TABLE "option_choices" RENAME COLUMN "label" TO "name"`,
    );
    await queryRunner.query(
      `ALTER TABLE "option_choices" RENAME COLUMN "option_id" TO "option_group_id"`,
    );
    await queryRunner.query(`ALTER TABLE "option_choices" RENAME TO "options"`);

    await queryRunner.query(
      `ALTER INDEX "IDX_product_options_product_id" RENAME TO "IDX_option_groups_product_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_options" RENAME CONSTRAINT "CHK_product_options_max" TO "CHK_option_groups_max"`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_options" RENAME CONSTRAINT "CHK_product_options_min" TO "CHK_option_groups_min"`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_options" DROP COLUMN "description"`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_options" RENAME COLUMN "label" TO "name"`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_options" RENAME TO "option_groups"`,
    );
  }
}
