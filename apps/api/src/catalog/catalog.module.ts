import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { CatalogController } from './catalog.controller.js';
import { CatalogService } from './catalog.service.js';
import { Category } from '../categories/category.entity.js';
import { SubCategory } from '../categories/subcategory.entity.js';
import { User } from '../users/user.entity.js';
import { Product } from '../products/product.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Product, Category, SubCategory, User]),
    AuthModule,
  ],
  controllers: [CatalogController],
  providers: [CatalogService],
  exports: [CatalogService],
})
export class CatalogModule {}
