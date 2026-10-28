import { Check, Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { OptionGroup } from './option-group.entity';

/**
 * Option d'un groupe (« À point », « Bacon +1,50 € »...).
 */
@Entity('options')
@Check('CHK_options_price_delta', '"price_delta_cents" >= 0')
export class ProductOption extends BaseEntity {
  @Index('IDX_options_option_group_id')
  @Column({ name: 'option_group_id', type: 'uuid' })
  optionGroupId: string;

  @ManyToOne(() => OptionGroup, (group) => group.options, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'option_group_id' })
  optionGroup: OptionGroup;

  @Column({ length: 100 })
  name: string;

  /** Supplément ajouté au prix du produit, en centimes. */
  @Column({ name: 'price_delta_cents', type: 'int', default: 0 })
  priceDeltaCents: number;

  @Column({ name: 'is_available', default: true })
  isAvailable: boolean;

  @Column({ type: 'int', default: 0 })
  position: number;
}
