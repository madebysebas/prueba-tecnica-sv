import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from './product.entity.js';
import { Repository } from 'typeorm';
import { CategoriesService } from '../categories/categories.service.js';
import { UpsertProductDto } from './dto/product.dto.js';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepo: Repository<Product>,
    private readonly categoriesService: CategoriesService,
  ) {}

  getProducts() {
    return this.productsRepo.find({
      relations: { subCategory: { category: true } },
      order: { id: 'ASC' },
    });
  }

  async getProductById(id: number) {
    const product = await this.productsRepo.findOne({
      where: { id },
      relations: { subCategory: { category: true } },
    });

    if (!product) {
      throw new NotFoundException(`Producto con id ${id} no existe`);
    }

    return product;
  }

  async createProduct(dto: UpsertProductDto, actorUsername: string) {
    const upcNum = Number(dto.upcCode);
    const duplicated = await this.productsRepo.findOne({
      where: { upcCode: upcNum },
    });
    if (duplicated) {
      throw new ConflictException(
        `El código UPC ${dto.upcCode} ya existe en el catálogo`,
      );
    }

    const subCategory = await this.categoriesService.resolveSubCategory(
      dto.categoryCode,
      dto.subCategoryCode,
    );
    const nowIso = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');

    const product = this.productsRepo.create({
      upcCode: upcNum,
      upcDescription: dto.upcDescription,
      subCategoryId: subCategory.id,
      dateAdded: dto.dateAdded || nowIso,
      updatedDate: dto.updatedDate || nowIso,
      addedBy: dto.addedBy || actorUsername,
      modifiedBy: dto.modifiedBy || actorUsername,
    });

    const saved = await this.productsRepo.save(product);
    return this.getProductById(saved.id);
  }

  async updateProduct(
    id: number,
    dto: UpsertProductDto,
    actorUsername: string,
  ) {
    const existing = await this.getProductById(id);
    const upcNum = Number(dto.upcCode);

    if (existing.upcCode !== upcNum) {
      const duplicated = await this.productsRepo.findOne({
        where: { upcCode: upcNum },
      });
      if (duplicated) {
        throw new ConflictException(
          `El código UPC ${dto.upcCode} ya existe en el catálogo`,
        );
      }
    }

    const subCategory = await this.categoriesService.resolveSubCategory(
      dto.categoryCode,
      dto.subCategoryCode,
    );
    const nowIso = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');

    existing.upcCode = upcNum;
    existing.upcDescription = dto.upcDescription;
    existing.subCategoryId = subCategory.id;
    existing.subCategory = subCategory;
    existing.dateAdded = dto.dateAdded || existing.dateAdded;
    existing.updatedDate = dto.updatedDate || nowIso;
    existing.addedBy = dto.addedBy || existing.addedBy;
    existing.modifiedBy = dto.modifiedBy || actorUsername;

    await this.productsRepo.save(existing);
    return this.getProductById(id);
  }

  async deleteProduct(id: number) {
    const existing = await this.getProductById(id);
    await this.productsRepo.remove(existing);
    return { deleted: true, id };
  }
}
