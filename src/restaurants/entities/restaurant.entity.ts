import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { MenuCategory } from '../../categories/entities/menu-category.entity';
import { BaseEntity } from '../../common/entities/base.entity';
import { CuisineType } from '../../cuisine-types/entities/cuisine-type.entity';
import { City } from '../../geography/entities/city.entity';
import { Supplier } from '../../suppliers/entities/supplier.entity';
import { OpeningHour } from './opening-hour.entity';

/** PostgreSQL renvoie les `numeric` en chaîne : conversion en nombre. */
const coordinateTransformer = {
  to: (value: number) => value,
  from: (value: string | null) => (value === null ? null : Number(value)),
};

@Entity('restaurants')
@Check('CHK_restaurants_price_range', '"price_range" BETWEEN 1 AND 3')
@Check('CHK_restaurants_delivery_fee', '"delivery_fee_cents" >= 0')
@Check('CHK_restaurants_minimum_order', '"minimum_order_cents" >= 0')
@Check('CHK_restaurants_preparation', '"preparation_minutes" > 0')
export class Restaurant extends BaseEntity {
  @Index('IDX_restaurants_city_id')
  @Column({ name: 'city_id', type: 'uuid' })
  cityId: string;

  @ManyToOne(() => City, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'city_id' })
  city: City;

  /** Franchisé propriétaire, géré par le service Auth (référence externe, sans FK). */
  @Column({ name: 'owner_user_id', type: 'uuid', nullable: true })
  ownerUserId: string | null;

  @Column({ length: 120 })
  name: string;

  @Column({ length: 140, unique: true })
  slug: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  /** Téléphone au format E.164 (+33199001234). */
  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string | null;

  @Column({ type: 'varchar', length: 254, nullable: true })
  email: string | null;

  @Column({ name: 'address_line1', length: 200 })
  addressLine1: string;

  @Column({
    name: 'address_line2',
    type: 'varchar',
    length: 200,
    nullable: true,
  })
  addressLine2: string | null;

  @Column({ name: 'postal_code', length: 10 })
  postalCode: string;

  @Column({
    type: 'numeric',
    precision: 9,
    scale: 6,
    transformer: coordinateTransformer,
  })
  latitude: number;

  @Column({
    type: 'numeric',
    precision: 9,
    scale: 6,
    transformer: coordinateTransformer,
  })
  longitude: number;

  @Column({ name: 'logo_url', type: 'varchar', length: 500, nullable: true })
  logoUrl: string | null;

  @Column({
    name: 'cover_image_url',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  coverImageUrl: string | null;

  /** Gamme de prix affichée : 1 = €, 2 = €€, 3 = €€€. */
  @Column({ name: 'price_range', type: 'smallint' })
  priceRange: number;

  @Column({ name: 'delivery_fee_cents', type: 'int', default: 0 })
  deliveryFeeCents: number;

  @Column({ name: 'minimum_order_cents', type: 'int', default: 0 })
  minimumOrderCents: number;

  /** Temps moyen de préparation d'une commande, en minutes. */
  @Column({ name: 'preparation_minutes', type: 'smallint', default: 20 })
  preparationMinutes: number;

  /** Faux : le restaurant n'apparaît plus dans l'application (fermeture, suspension). */
  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @OneToMany(() => OpeningHour, (openingHour) => openingHour.restaurant)
  openingHours: OpeningHour[];

  @OneToMany(() => MenuCategory, (category) => category.restaurant)
  menuCategories: MenuCategory[];

  @OneToMany(() => Supplier, (supplier) => supplier.restaurant)
  suppliers: Supplier[];

  @ManyToMany(() => CuisineType)
  @JoinTable({
    name: 'restaurant_cuisine_types',
    joinColumn: { name: 'restaurant_id' },
    inverseJoinColumn: { name: 'cuisine_type_id' },
  })
  cuisineTypes: CuisineType[];
}
