import {
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToMany,
  ManyToOne,
  Unique,
} from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';
import { Product } from '../../products/entities/product.entity';
import { Supplier } from '../../suppliers/entities/supplier.entity';

@Entity('ingredients')
@Unique('UQ_ingredients_supplier_name', ['supplierId', 'name'])
@Check('CHK_ingredients_stock_quantity', '"stock_quantity" >= 0')
export class Ingredient extends BaseEntity {
  @Column({ name: 'supplier_id', type: 'uuid' })
  supplierId: string;

  @ManyToOne(() => Supplier, (supplier) => supplier.ingredients, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'supplier_id' })
  supplier: Supplier;

  @Column({ length: 150 })
  name: string;

  @Column({ name: 'stock_quantity', type: 'int', default: 0 })
  stockQuantity: number;

  @ManyToMany(() => Product, (product) => product.ingredients, {
    onDelete: 'RESTRICT',
  })
  products: Product[];
}
