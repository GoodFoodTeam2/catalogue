import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { OptionChoice } from './option-choice.entity';
import { Product } from './product.entity';

@Entity('product_options')
@Check('CHK_product_options_min', '"min_selections" >= 0')
@Check('CHK_product_options_max', '"max_selections" >= "min_selections"')
export class ProductOption extends BaseEntity {
  @Index('IDX_product_options_product_id')
  @Column({ name: 'product_id', type: 'uuid' })
  productId: string;

  @ManyToOne(() => Product, (product) => product.options, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ length: 100 })
  label: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ name: 'min_selections', type: 'smallint', default: 0 })
  minSelections: number;

  @Column({ name: 'max_selections', type: 'smallint', default: 1 })
  maxSelections: number;

  @OneToMany(() => OptionChoice, (choice) => choice.option, { cascade: true })
  choices: OptionChoice[];
}
