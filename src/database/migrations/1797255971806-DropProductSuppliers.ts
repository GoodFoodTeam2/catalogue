import { MigrationInterface, QueryRunner } from 'typeorm';

export class DropProductSuppliers1797255971806 implements MigrationInterface {
  name = 'DropProductSuppliers1797255971806';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "product_suppliers"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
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
      `ALTER TABLE "product_suppliers" ADD CONSTRAINT "FK_c1b61c92463463f577fac49b95c" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_suppliers" ADD CONSTRAINT "FK_be4a36f37c7345ab274ec4656d2" FOREIGN KEY ("supplier_id") REFERENCES "suppliers"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }
}
