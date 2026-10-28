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
import { Product } from './product.entity';
import { ProductOption } from './product-option.entity';

/**
 * Groupe d'options d'un produit (« Cuisson », « Suppléments »...).
 * Le client choisit entre `minSelections` et `maxSelections` options :
 * min = 1 et max = 1 pour un choix obligatoire unique, min = 0 pour un groupe facultatif.
 */
@Entity('option_groups')
@Check('CHK_option_groups_min', '"min_selections" >= 0')
@Check('CHK_option_groups_max', '"max_selections" >= "min_selections"')
export class OptionGroup extends BaseEntity {
  @Index('IDX_option_groups_product_id')
  @Column({ name: 'product_id', type: 'uuid' })
  productId: string;

  @ManyToOne(() => Product, (product) => product.optionGroups, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @Column({ length: 100 })
  name: string;

  @Column({ name: 'min_selections', type: 'smallint', default: 0 })
  minSelections: number;

  @Column({ name: 'max_selections', type: 'smallint', default: 1 })
  maxSelections: number;

  @Column({ type: 'int', default: 0 })
  position: number;

  @OneToMany(() => ProductOption, (option) => option.optionGroup, {
    cascade: true,
  })
  options: ProductOption[];
}
