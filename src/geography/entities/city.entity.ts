import { Column, Entity, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { Country } from './country.entity';

@Entity('cities')
@Unique('UQ_cities_country_name', ['countryId', 'name'])
export class City extends BaseEntity {
  @Column({ name: 'country_id', type: 'uuid' })
  countryId: string;

  @ManyToOne(() => Country, (country) => country.cities, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'country_id' })
  country: Country;

  @Column({ length: 100 })
  name: string;

  /** Fuseau horaire IANA (Europe/Paris), utilisé pour interpréter les horaires d'ouverture. */
  @Column({ length: 64 })
  timezone: string;
}
