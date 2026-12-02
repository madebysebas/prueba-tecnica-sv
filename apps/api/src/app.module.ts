import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './users/user.entity.js';
import { AuthModule } from './auth/auth.module.js';
import { CategoriesModule } from './categories/categories.module.js';
import { ProductsModule } from './products/products.module.js';
import { CatalogModule } from './catalog/catalog.module.js';
import { Category } from './categories/category.entity.js';
import { SubCategory } from './categories/subcategory.entity.js';
import { Product } from './products/product.entity.js';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.POSTGRES_HOST || 'localhost',
      port: Number(process.env.POSTGRES_PORT) || 5432,
      username: process.env.POSTGRES_USER || 'prueba',
      password: process.env.POSTGRES_PASSWORD || 'prueba123',
      database: process.env.POSTGRES_DB || 'productos_upc',
      entities: [User, Category, SubCategory, Product],
      synchronize: true,
    }),
    AuthModule,
    CategoriesModule,
    ProductsModule,
    CatalogModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
