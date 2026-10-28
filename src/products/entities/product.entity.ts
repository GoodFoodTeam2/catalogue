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
import { OptionGroup } from './option-group.entity';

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

  /** Ordre d'affichage dans la catégorie (croissant). */
  @Column({ type: 'int', default: 0 })
  position: number;

  @ManyToMany(() => Allergen)
  @JoinTable({
    name: 'product_allergens',
    joinColumn: { name: 'product_id' },
    inverseJoinColumn: { name: 'allergen_id' },
  })
  allergens: Allergen[];

  @OneToMany(() => OptionGroup, (group) => group.product, { cascade: true })
  optionGroups: OptionGroup[];
}
