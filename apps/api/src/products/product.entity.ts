import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { SubCategory } from '../categories/subcategory.entity.js';

const bigintTransformer = {
  to: (value?: number | string) =>
    value === undefined ? undefined : String(value),
  from: (value?: string | null) => (value ? Number(value) : null),
};

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'bigint', unique: true, transformer: bigintTransformer })
  upcCode: number;

  @Column()
  upcDescription: string;

  @Column()
  subCategoryId: number;

  @ManyToOne(() => SubCategory, (sub) => sub.products, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'subCategoryId' })
  subCategory: SubCategory;

  @Column({ type: 'varchar', length: 30 })
  dateAdded: string;

  @Column({ type: 'varchar', length: 30 })
  updatedDate: string;

  @Column()
  addedBy: string;

  @Column()
  modifiedBy: string;
}
