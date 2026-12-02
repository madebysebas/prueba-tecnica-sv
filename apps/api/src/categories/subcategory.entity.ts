import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Unique,
} from 'typeorm';
import type { Category } from './category.entity.js';
import type { Product } from '../products/product.entity.js';

@Entity('subcategories')
@Unique(['code', 'categoryId'])
export class SubCategory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  code: string;

  @Column()
  categoryId: number;

  @ManyToOne('Category', 'subCategories', { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'categoryId' })
  category: Category;

  @OneToMany('Product', 'subCategory')
  products: Product[];
}
