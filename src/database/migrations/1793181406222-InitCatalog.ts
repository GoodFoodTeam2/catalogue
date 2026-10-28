import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitCatalog1793181406222 implements MigrationInterface {
  name = 'InitCatalog1793181406222';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "allergens" ("id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "code" character varying(30) NOT NULL, "name" character varying(100) NOT NULL, CONSTRAINT "UQ_14fad2e40f7a69603768a181bcc" UNIQUE ("code"), CONSTRAINT "PK_c8da6052d5476bc22463c7f8321" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "options" ("id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "option_group_id" uuid NOT NULL, "name" character varying(100) NOT NULL, "price_delta_cents" integer NOT NULL DEFAULT '0', "is_available" boolean NOT NULL DEFAULT true, "position" integer NOT NULL DEFAULT '0', CONSTRAINT "CHK_options_price_delta" CHECK ("price_delta_cents" >= 0), CONSTRAINT "PK_d232045bdb5c14d932fba18d957" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_options_option_group_id" ON "options" ("option_group_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "option_groups" ("id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "product_id" uuid NOT NULL, "name" character varying(100) NOT NULL, "min_selections" smallint NOT NULL DEFAULT '0', "max_selections" smallint NOT NULL DEFAULT '1', "position" integer NOT NULL DEFAULT '0', CONSTRAINT "CHK_option_groups_max" CHECK ("max_selections" >= "min_selections"), CONSTRAINT "CHK_option_groups_min" CHECK ("min_selections" >= 0), CONSTRAINT "PK_5078ac50f999db2431883a4dfb2" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_option_groups_product_id" ON "option_groups" ("product_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "products" ("id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "category_id" uuid NOT NULL, "name" character varying(150) NOT NULL, "description" text, "price_cents" integer NOT NULL, "image_url" character varying(500), "is_vegetarian" boolean NOT NULL DEFAULT false, "is_available" boolean NOT NULL DEFAULT true, "position" integer NOT NULL DEFAULT '0', CONSTRAINT "UQ_products_category_name" UNIQUE ("category_id", "name"), CONSTRAINT "CHK_products_price_cents" CHECK ("price_cents" >= 0), CONSTRAINT "PK_0806c755e0aca124e67c0cf6d7d" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "cuisine_types" ("id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "name" character varying(50) NOT NULL, "slug" character varying(60) NOT NULL, CONSTRAINT "UQ_3ef946c2e6ee97ddd4d038843a1" UNIQUE ("slug"), CONSTRAINT "PK_d58531c12636aa4d81d30b375e6" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "countries" ("id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "iso_code" character(2) NOT NULL, "name" character varying(100) NOT NULL, "currency_code" character(3) NOT NULL, CONSTRAINT "UQ_31d60a54633e88225b40081e187" UNIQUE ("iso_code"), CONSTRAINT "PK_b2d7006793e8697ab3ae2deff18" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "cities" ("id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "country_id" uuid NOT NULL, "name" character varying(100) NOT NULL, "timezone" character varying(64) NOT NULL, CONSTRAINT "UQ_cities_country_name" UNIQUE ("country_id", "name"), CONSTRAINT "PK_4762ffb6e5d198cfec5606bc11e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "opening_hours" ("id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "restaurant_id" uuid NOT NULL, "day_of_week" smallint NOT NULL, "opens_at" TIME NOT NULL, "closes_at" TIME NOT NULL, CONSTRAINT "UQ_opening_hours_slot" UNIQUE ("restaurant_id", "day_of_week", "opens_at"), CONSTRAINT "CHK_opening_hours_range" CHECK ("opens_at" < "closes_at"), CONSTRAINT "CHK_opening_hours_day" CHECK ("day_of_week" BETWEEN 1 AND 7), CONSTRAINT "PK_09415e2b345103b1f5971464f85" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "restaurants" ("id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "city_id" uuid NOT NULL, "owner_user_id" uuid, "name" character varying(120) NOT NULL, "slug" character varying(140) NOT NULL, "description" text, "phone" character varying(20), "email" character varying(254), "address_line1" character varying(200) NOT NULL, "address_line2" character varying(200), "postal_code" character varying(10) NOT NULL, "latitude" numeric(9,6) NOT NULL, "longitude" numeric(9,6) NOT NULL, "logo_url" character varying(500), "cover_image_url" character varying(500), "price_range" smallint NOT NULL, "delivery_fee_cents" integer NOT NULL DEFAULT '0', "minimum_order_cents" integer NOT NULL DEFAULT '0', "preparation_minutes" smallint NOT NULL DEFAULT '20', "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_afb6330c019768b4c3f9a65303c" UNIQUE ("slug"), CONSTRAINT "CHK_restaurants_preparation" CHECK ("preparation_minutes" > 0), CONSTRAINT "CHK_restaurants_minimum_order" CHECK ("minimum_order_cents" >= 0), CONSTRAINT "CHK_restaurants_delivery_fee" CHECK ("delivery_fee_cents" >= 0), CONSTRAINT "CHK_restaurants_price_range" CHECK ("price_range" BETWEEN 1 AND 3), CONSTRAINT "PK_e2133a72eb1cc8f588f7b503e68" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_restaurants_city_id" ON "restaurants" ("city_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "menu_categories" ("id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "restaurant_id" uuid NOT NULL, "name" character varying(100) NOT NULL, "description" text, "position" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "UQ_menu_categories_restaurant_name" UNIQUE ("restaurant_id", "name"), CONSTRAINT "PK_124ae987900336f983881cb04e6" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "product_allergens" ("product_id" uuid NOT NULL, "allergen_id" uuid NOT NULL, CONSTRAINT "PK_8b274962dda7e3c0088c2a3907d" PRIMARY KEY ("product_id", "allergen_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_8c91a725fcb1b0bc95e7b75a77" ON "product_allergens" ("product_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_9caa91847e22615a572ef8ea6f" ON "product_allergens" ("allergen_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "restaurant_cuisine_types" ("restaurant_id" uuid NOT NULL, "cuisine_type_id" uuid NOT NULL, CONSTRAINT "PK_7886976c92ad2b9e78fc78f4d33" PRIMARY KEY ("restaurant_id", "cuisine_type_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_cc49d29ae80258cebaf50ea659" ON "restaurant_cuisine_types" ("restaurant_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_f94dad57d9681842dd8e50ce71" ON "restaurant_cuisine_types" ("cuisine_type_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "options" ADD CONSTRAINT "FK_1ebcef25833b5bb7e60a84da3d0" FOREIGN KEY ("option_group_id") REFERENCES "option_groups"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "option_groups" ADD CONSTRAINT "FK_2efa9bf7fe54afc69899fb6e009" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "products" ADD CONSTRAINT "FK_9a5f6868c96e0069e699f33e124" FOREIGN KEY ("category_id") REFERENCES "menu_categories"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "cities" ADD CONSTRAINT "FK_4aa0d9a52c36ff93415934e2d2b" FOREIGN KEY ("country_id") REFERENCES "countries"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "opening_hours" ADD CONSTRAINT "FK_07df934a54a9efa05de6089546a" FOREIGN KEY ("restaurant_id") REFERENCES "restaurants"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "restaurants" ADD CONSTRAINT "FK_60f31869e557e8d6d49aaa1b1a1" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "menu_categories" ADD CONSTRAINT "FK_a1650861201d802c0ad078fff8e" FOREIGN KEY ("restaurant_id") REFERENCES "restaurants"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_allergens" ADD CONSTRAINT "FK_8c91a725fcb1b0bc95e7b75a776" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_allergens" ADD CONSTRAINT "FK_9caa91847e22615a572ef8ea6f6" FOREIGN KEY ("allergen_id") REFERENCES "allergens"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "restaurant_cuisine_types" ADD CONSTRAINT "FK_cc49d29ae80258cebaf50ea6590" FOREIGN KEY ("restaurant_id") REFERENCES "restaurants"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "restaurant_cuisine_types" ADD CONSTRAINT "FK_f94dad57d9681842dd8e50ce717" FOREIGN KEY ("cuisine_type_id") REFERENCES "cuisine_types"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "restaurant_cuisine_types" DROP CONSTRAINT "FK_f94dad57d9681842dd8e50ce717"`,
    );
    await queryRunner.query(
      `ALTER TABLE "restaurant_cuisine_types" DROP CONSTRAINT "FK_cc49d29ae80258cebaf50ea6590"`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_allergens" DROP CONSTRAINT "FK_9caa91847e22615a572ef8ea6f6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "product_allergens" DROP CONSTRAINT "FK_8c91a725fcb1b0bc95e7b75a776"`,
    );
    await queryRunner.query(
      `ALTER TABLE "menu_categories" DROP CONSTRAINT "FK_a1650861201d802c0ad078fff8e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "restaurants" DROP CONSTRAINT "FK_60f31869e557e8d6d49aaa1b1a1"`,
    );
    await queryRunner.query(
      `ALTER TABLE "opening_hours" DROP CONSTRAINT "FK_07df934a54a9efa05de6089546a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "cities" DROP CONSTRAINT "FK_4aa0d9a52c36ff93415934e2d2b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "products" DROP CONSTRAINT "FK_9a5f6868c96e0069e699f33e124"`,
    );
    await queryRunner.query(
      `ALTER TABLE "option_groups" DROP CONSTRAINT "FK_2efa9bf7fe54afc69899fb6e009"`,
    );
    await queryRunner.query(
      `ALTER TABLE "options" DROP CONSTRAINT "FK_1ebcef25833b5bb7e60a84da3d0"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_f94dad57d9681842dd8e50ce71"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_cc49d29ae80258cebaf50ea659"`,
    );
    await queryRunner.query(`DROP TABLE "restaurant_cuisine_types"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_9caa91847e22615a572ef8ea6f"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_8c91a725fcb1b0bc95e7b75a77"`,
    );
    await queryRunner.query(`DROP TABLE "product_allergens"`);
    await queryRunner.query(`DROP TABLE "menu_categories"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_restaurants_city_id"`);
    await queryRunner.query(`DROP TABLE "restaurants"`);
    await queryRunner.query(`DROP TABLE "opening_hours"`);
    await queryRunner.query(`DROP TABLE "cities"`);
    await queryRunner.query(`DROP TABLE "countries"`);
    await queryRunner.query(`DROP TABLE "cuisine_types"`);
    await queryRunner.query(`DROP TABLE "products"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_option_groups_product_id"`,
    );
    await queryRunner.query(`DROP TABLE "option_groups"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_options_option_group_id"`,
    );
    await queryRunner.query(`DROP TABLE "options"`);
    await queryRunner.query(`DROP TABLE "allergens"`);
  }
}
