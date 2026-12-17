import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';

/**
 * Type de cuisine commun à toute l'application (Burgers, Italien, Healthy...),
 * utilisé pour filtrer les restaurants.
 */
@Entity('cuisine_types')
export class CuisineType extends BaseEntity {
  @Column({ length: 50 })
  name: string;

  @Column({ length: 60, unique: true })
  slug: string;
}
