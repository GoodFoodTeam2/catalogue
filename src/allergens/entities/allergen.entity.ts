import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { AllergenCode } from '../allergen-code.enum';

/**
 * Allergène réglementaire. Table de référence remplie par migration.
 */
@Entity('allergens')
export class Allergen extends BaseEntity {
  @Column({ type: 'varchar', length: 30, unique: true })
  code: AllergenCode;

  @Column({ length: 100 })
  name: string;
}
