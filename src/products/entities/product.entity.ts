import {
  Check,
  Column,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  Unique,
} from 'typeorm';
import { Allergen } from '../../allergens/entities/allergen.entity';
import { MenuCategory } from '../../categories/entities/menu-category.entity';
import { BaseEntity } from '../../common/entities/base.entity';
import { Ingredient } from '../../ingredients/entities/ingredient.entity';
import { Supplier } from '../../suppliers/entities/supplier.entity';
import { ProductOption } from './product-option.entity';

/**
 * Produit de la carte. Le restaurant se déduit de la catégorie.
 */
@Entity('products')
@Unique('UQ_products_category_name', ['categoryId', 'name'])
@Check('CHK_products_price_cents', '"price_cents" >= 0')
export class Product extends BaseEntity {
  @Column({ name: 'category_id', type: 'uuid' })
  categoryId: string;

  @ManyToOne(() => MenuCategory, (category) => category.products, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'category_id' })
  category: MenuCategory;

  @Column({ length: 150 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  /** Prix TTC en centimes d'euro. */
  @Column({ name: 'price_cents', type: 'int' })
  priceCents: number;

  @Column({ name: 'image_url', type: 'varchar', length: 500, nullable: true })
  imageUrl: string | null;

  @Column({ name: 'is_vegetarian', default: false })
  isVegetarian: boolean;

  /** Faux en cas de rupture : le produit reste sur la carte mais ne peut pas être commandé. */
  @Column({ name: 'is_available', default: true })
  isAvailable: boolean;

  @ManyToMany(() => Allergen)
  @JoinTable({
    name: 'product_allergens',
    joinColumn: { name: 'product_id' },
    inverseJoinColumn: { name: 'allergen_id' },
  })
  allergens: Allergen[];

  /** Fournisseurs du plat, tous rattachés au restaurant de sa catégorie. */
  @ManyToMany(() => Supplier, (supplier) => supplier.products)
  @JoinTable({
    name: 'product_suppliers',
    joinColumn: { name: 'product_id' },
    inverseJoinColumn: { name: 'supplier_id' },
  })
  suppliers: Supplier[];

  @ManyToMany(() => Ingredient, (ingredient) => ingredient.products)
  @JoinTable({
    name: 'product_ingredients',
    joinColumn: { name: 'product_id' },
    inverseJoinColumn: { name: 'ingredient_id' },
  })
  ingredients: Ingredient[];

  @OneToMany(() => ProductOption, (option) => option.product, {
    cascade: true,
  })
  options: ProductOption[];
}
