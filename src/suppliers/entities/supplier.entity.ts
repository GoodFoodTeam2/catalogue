import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  Unique,
} from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { Ingredient } from '../../ingredients/entities/ingredient.entity';
import { Restaurant } from '../../restaurants/entities/restaurant.entity';

/**
 * Fournisseur d'un restaurant. Il n'existe pas de fournisseur commun au réseau :
 * chaque franchisé saisit ou importe les siens.
 */
@Entity('suppliers')
@Unique('UQ_suppliers_restaurant_name', ['restaurantId', 'name'])
export class Supplier extends BaseEntity {
  @Column({ name: 'restaurant_id', type: 'uuid' })
  restaurantId: string;

  @ManyToOne(() => Restaurant, (restaurant) => restaurant.suppliers, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'restaurant_id' })
  restaurant: Restaurant;

  @Column({ length: 150 })
  name: string;

  @Column({
    name: 'contact_name',
    type: 'varchar',
    length: 150,
    nullable: true,
  })
  contactName: string | null;

  @Column({ type: 'varchar', length: 254, nullable: true })
  email: string | null;

  /** Téléphone au format E.164 (+33199001234). */
  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @OneToMany(() => Ingredient, (ingredient) => ingredient.supplier)
  ingredients: Ingredient[];
}
