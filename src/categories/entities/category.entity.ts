import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { Product } from '../../products/entities/product.entity';

/**
 * Catégorie de la carte d'un restaurant (Entrées, Burgers, Desserts...).
 * Chaque restaurant possède ses propres catégories.
 */
@Entity('categories')
@Unique('UQ_categories_restaurant_name', ['restaurantId', 'name'])
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Identifiant du restaurant, géré par un autre service (référence externe, sans clé étrangère). */
  @Index('IDX_categories_restaurant_id')
  @Column({ name: 'restaurant_id', type: 'uuid' })
  restaurantId: string;

  @Column({ length: 100 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  /** Ordre d'affichage sur la carte (croissant). */
  @Column({ type: 'int', default: 0 })
  position: number;

  @OneToMany(() => Product, (product) => product.category)
  products: Product[];

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
