import { Check, Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { ProductOption } from './product-option.entity';

@Entity('option_choices')
@Check('CHK_option_choices_price_delta', '"price_delta_cents" >= 0')
export class OptionChoice extends BaseEntity {
  @Index('IDX_option_choices_option_id')
  @Column({ name: 'option_id', type: 'uuid' })
  optionId: string;

  @ManyToOne(() => ProductOption, (option) => option.choices, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'option_id' })
  option: ProductOption;

  @Column({ length: 100 })
  label: string;

  @Column({ name: 'price_delta_cents', type: 'int', default: 0 })
  priceDeltaCents: number;

  @Column({ name: 'is_available', default: true })
  isAvailable: boolean;
}
