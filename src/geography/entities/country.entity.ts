import { Column, Entity, OneToMany } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { City } from './city.entity';

@Entity('countries')
export class Country extends BaseEntity {
  /** Code ISO 3166-1 alpha-2 (FR, BE, LU). */
  @Column({ name: 'iso_code', type: 'char', length: 2, unique: true })
  isoCode: string;

  @Column({ length: 100 })
  name: string;

  /** Code devise ISO 4217 (EUR). */
  @Column({ name: 'currency_code', type: 'char', length: 3 })
  currencyCode: string;

  @OneToMany(() => City, (city) => city.country)
  cities: City[];
}
