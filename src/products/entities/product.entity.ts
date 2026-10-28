import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { Category } from '../../categories/entities/category.entity';
import { Allergen } from '../enums/allergen.enum';

/**
 * Produit vendu par un restaurant. Chaque restaurant gère ses propres produits et prix.
 */
@Entity('products')
@Unique('UQ_products_restaurant_name', ['restaurantId', 'name'])
@Check('CHK_products_price_cents_positive', '"price_cents" >= 0')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Identifiant du restaurant, géré par un autre service (référence externe, sans clé étrangère). */
  @Index('IDX_products_restaurant_id')
  @Column({ name: 'restaurant_id', type: 'uuid' })
  restaurantId: string;

  @Column({ name: 'category_id', type: 'uuid' })
  categoryId: string;

  @ManyToOne(() => Category, (category) => category.products, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @Column({ length: 150 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  /** Prix TTC en centimes d'euro (évite les erreurs d'arrondi des décimaux). */
  @Column({ name: 'price_cents', type: 'int' })
  priceCents: number;

  @Column({
    type: 'enum',
    enum: Allergen,
    enumName: 'allergen',
    array: true,
    default: '{}',
  })
  allergens: Allergen[];

  @Column({ name: 'is_vegetarian', default: false })
  isVegetarian: boolean;

  /** Faux en cas de rupture : le produit reste sur la carte mais ne peut pas être commandé. */
  @Column({ name: 'is_available', default: true })
  isAvailable: boolean;

  @Column({ name: 'image_url', type: 'varchar', length: 500, nullable: true })
  imageUrl: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
