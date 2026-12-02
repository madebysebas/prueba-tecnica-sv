import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Unique,
} from 'typeorm';
import { Category } from './category.entity.js';
import { Product } from '../products/product.entity.js';

@Entity('subcategories')
@Unique(['code', 'categoryId'])
export class SubCategory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  code: string;

  @Column()
  categoryId: number;

  @ManyToOne(() => Category, (cat) => cat.subCategories, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'categoryId' })
  category: Category;

  @OneToMany(() => Product, (prod) => prod.subCategory)
  products: Product[];
}
