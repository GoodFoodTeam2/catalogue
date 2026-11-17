import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSuppliers1794906632639 implements MigrationInterface {
  name = 'AddSuppliers1794906632639';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "suppliers" ("id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "restaurant_id" uuid NOT NULL, "name" character varying(150) NOT NULL, "contact_name" character varying(150), "email" character varying(254), "phone" character varying(20), "notes" text, CONSTRAINT "UQ_suppliers_restaurant_name" UNIQUE ("restaurant_id", "name"), CONSTRAINT "PK_b70ac51766a9e3144f778cfe81e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "product_suppliers" ("product_id" uuid NOT NULL, "supplier_id" uuid NOT NULL, CONSTRAINT "PK_0417cd29610720c9b12d82eb46b" PRIMARY KEY ("product_id", "supplier_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_c1b61c92463463f577fac49b95" ON "product_suppliers" ("product_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_be4a36f37c7345ab274ec4656d" ON "product_suppliers" ("supplier_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "suppliers" ADD CONSTRAINT "FK_a67f4a7121545a298932438d4d2" FOREIGN KEY ("restaurant_id") REFERENCES "restaurants"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_suppliers" ADD CONSTRAINT "FK_c1b61c92463463f577fac49b95c" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_suppliers" ADD CONSTRAINT "FK_be4a36f37c7345ab274ec4656d2" FOREIGN KEY ("supplier_id") REFERENCES "suppliers"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "product_suppliers" DROP CONSTRAINT "FK_be4a36f37c7345ab274ec4656d2"`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_suppliers" DROP CONSTRAINT "FK_c1b61c92463463f577fac49b95c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "suppliers" DROP CONSTRAINT "FK_a67f4a7121545a298932438d4d2"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_be4a36f37c7345ab274ec4656d"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_c1b61c92463463f577fac49b95"`,
    );
    await queryRunner.query(`DROP TABLE "product_suppliers"`);
    await queryRunner.query(`DROP TABLE "suppliers"`);
  }
}
