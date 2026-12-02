import * as fs from 'fs';
import * as path from 'path';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { parse } from 'csv-parse/sync';
import { Category } from '../categories/category.entity.js';
import { SubCategory } from '../categories/subcategory.entity.js';
import { Product } from '../products/product.entity.js';
import { User } from '../users/user.entity.js';

@Injectable()
export class CatalogService {
  constructor(
    @InjectRepository(Category)
    private readonly categoriesRepo: Repository<Category>,
    @InjectRepository(SubCategory)
    private readonly subCategoryRepo: Repository<SubCategory>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(User) private readonly userRepo: Repository<User>,
  ) {}

  async loadInitialData() {
    await this.ensureSeedUsers();

    const csvPath = path.resolve(
      process.cwd(),
      '..',
      '..',
      'data',
      'productos.csv',
    );
    const fallbackPath = path.resolve(process.cwd(), 'data', 'productos.csv');
    const targetPath = fs.existsSync(csvPath) ? csvPath : fallbackPath;

    if (!fs.existsSync(targetPath)) {
      throw new NotFoundException('No se encontró data/productos.csv');
    }

    const content = fs.readFileSync(targetPath, 'utf-8');
    const rows = parse(content, {
      from_line: 2,
      skip_empty_lines: true,
      relax_column_count: true,
      trim: true,
    }) as string[][];

    let categoriesCreated = 0;
    let subCategoriesCreated = 0;
    let productsCreated = 0;

    for (let i = 0; i < rows.length; i++) {
      let cols = rows[i];

      if (cols.length > 9) {
        const extraCount = cols.length - 9;
        const id = cols[0];
        const description = cols.slice(1, 1 + extraCount + 1).join(', ');
        const rest = cols.slice(1 + extraCount + 1);
        cols = [id, description, ...rest];
      }

      const [
        ,
        upcDescriptionRaw,
        upcRaw,
        categoryCodeRaw,
        subCategoryCodeRaw,
        dateAddedRaw,
        updatedDateRaw,
        addedByRaw,
        modifiedByRaw,
      ] = cols;

      const upcRawClean = (upcRaw ?? '').trim();
      const upcDescription = (upcDescriptionRaw ?? '').trim();
      const categoryCode = (categoryCodeRaw ?? '').trim();
      const subCategoryCode = (subCategoryCodeRaw ?? '').trim();

      if (
        !/^\d{12}$/.test(upcRawClean) ||
        !upcDescription ||
        !categoryCode ||
        !subCategoryCode
      ) {
        continue;
      }

      let category = await this.categoriesRepo.findOne({
        where: { code: categoryCode },
      });

      if (!category) {
        category = await this.categoriesRepo.save(
          this.categoriesRepo.create({ code: categoryCode }),
        );
        categoriesCreated++;
      }

      let subCategory = await this.subCategoryRepo.findOne({
        where: { code: subCategoryCode, categoryId: category.id },
      });

      if (!subCategory) {
        subCategory = await this.subCategoryRepo.save(
          this.subCategoryRepo.create({
            code: subCategoryCode,
            categoryId: category.id,
          }),
        );
        subCategoriesCreated++;
      }

      const upcNum = Number(upcRawClean);
      const existsProduct = await this.productRepo.findOne({
        where: { upcCode: upcNum },
      });

      if (!existsProduct) {
        const nowIso = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
        await this.productRepo.save(
          this.productRepo.create({
            upcCode: upcNum,
            upcDescription,
            subCategoryId: subCategory.id,
            dateAdded: (dateAddedRaw ?? '').trim() || nowIso,
            updatedDate: (updatedDateRaw ?? '').trim() || nowIso,
            addedBy: (addedByRaw ?? '').trim() || 'csv-loader',
            modifiedBy: (modifiedByRaw ?? '').trim() || 'csv-loader',
          }),
        );
        productsCreated++;
      }
    }

    return {
      message: 'Carga inicial completada',
      summary: {
        totalRowsInCsv: rows.length,
        categoriesCreated,
        subCategoriesCreated,
        productsCreated,
      },
    };
  }

  private async ensureSeedUsers() {
    const seeds: Array<{
      username: string;
      password: string;
      role: 'admin' | 'manager';
    }> = [
      { username: 'admin@prueba.local', password: 'Admin123!', role: 'admin' },
      {
        username: 'manager@prueba.local',
        password: 'Manager123!',
        role: 'manager',
      },
    ];

    for (const seed of seeds) {
      const found = await this.userRepo.findOne({
        where: { username: seed.username },
      });
      if (!found) {
        await this.userRepo.save(this.userRepo.create(seed));
      }
    }
  }
}
