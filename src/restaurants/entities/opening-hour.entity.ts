import { Check, Column, Entity, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { Restaurant } from './restaurant.entity';

/**
 * Créneau d'ouverture hebdomadaire. Plusieurs créneaux par jour sont possibles
 * (service du midi, service du soir). Heures locales, dans le fuseau de la ville.
 * Un créneau ne traverse pas minuit.
 */
@Entity('opening_hours')
@Unique('UQ_opening_hours_slot', ['restaurantId', 'dayOfWeek', 'opensAt'])
@Check('CHK_opening_hours_day', '"day_of_week" BETWEEN 1 AND 7')
@Check('CHK_opening_hours_range', '"opens_at" < "closes_at"')
export class OpeningHour extends BaseEntity {
  @Column({ name: 'restaurant_id', type: 'uuid' })
  restaurantId: string;

  @ManyToOne(() => Restaurant, (restaurant) => restaurant.openingHours, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'restaurant_id' })
  restaurant: Restaurant;

  /** Jour ISO 8601 : 1 = lundi ... 7 = dimanche. */
  @Column({ name: 'day_of_week', type: 'smallint' })
  dayOfWeek: number;

  /** Format HH:MM:SS. */
  @Column({ name: 'opens_at', type: 'time' })
  opensAt: string;

  @Column({ name: 'closes_at', type: 'time' })
  closesAt: string;
}
