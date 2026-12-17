import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddIngredients1797239222387 implements MigrationInterface {
  name = 'AddIngredients1797239222387';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "ingredients" ("id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "supplier_id" uuid NOT NULL, "name" character varying(150) NOT NULL, "stock_quantity" integer NOT NULL DEFAULT '0', CONSTRAINT "UQ_ingredients_supplier_name" UNIQUE ("supplier_id", "name"), CONSTRAINT "CHK_ingredients_stock_quantity" CHECK ("stock_quantity" >= 0), CONSTRAINT "PK_9240185c8a5507251c9f15e0649" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "product_ingredients" ("product_id" uuid NOT NULL, "ingredient_id" uuid NOT NULL, CONSTRAINT "PK_b814c9fd1a19b8e12704eb9fb93" PRIMARY KEY ("product_id", "ingredient_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_04c6e59f037eb2a72ca672d44f" ON "product_ingredients" ("product_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_2da52a63061f2c51bb4dacb4ef" ON "product_ingredients" ("ingredient_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "ingredients" ADD CONSTRAINT "FK_41195c800d27ac53b9764f9b46d" FOREIGN KEY ("supplier_id") REFERENCES "suppliers"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_ingredients" ADD CONSTRAINT "FK_04c6e59f037eb2a72ca672d44f5" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_ingredients" ADD CONSTRAINT "FK_2da52a63061f2c51bb4dacb4ef5" FOREIGN KEY ("ingredient_id") REFERENCES "ingredients"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "product_ingredients" DROP CONSTRAINT "FK_2da52a63061f2c51bb4dacb4ef5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_ingredients" DROP CONSTRAINT "FK_04c6e59f037eb2a72ca672d44f5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "ingredients" DROP CONSTRAINT "FK_41195c800d27ac53b9764f9b46d"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_2da52a63061f2c51bb4dacb4ef"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_04c6e59f037eb2a72ca672d44f"`,
    );
    await queryRunner.query(`DROP TABLE "product_ingredients"`);
    await queryRunner.query(`DROP TABLE "ingredients"`);
  }
}
