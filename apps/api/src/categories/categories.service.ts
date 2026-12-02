import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Category } from './category.entity.js';
import { Repository } from 'typeorm';
import { SubCategory } from './subcategory.entity.js';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
    @InjectRepository(SubCategory)
    private readonly subCategoryRepo: Repository<SubCategory>,
  ) {}

  getCategories() {
    return this.categoryRepo.find({
      relations: { subCategories: true },
      order: { code: 'asc' },
    });
  }

  async getSubCategoriesByCategoryCode(categoryCode: string) {
    const category = await this.categoryRepo.findOne({
      where: { code: categoryCode },
    });
    if (!category) {
      throw new NotFoundException(`Categoría ${categoryCode} no encontrada`);
    }
    return this.subCategoryRepo.find({
      where: { categoryId: category.id },
      relations: { category: true },
      order: { code: 'ASC' },
    });
  }

  async resolveSubCategory(categoryCode: string, subCategoryCode: string) {
    const category = await this.categoryRepo.findOne({
      where: { code: categoryCode },
    });
    if (!category) {
      throw new BadRequestException(`La categoría ${categoryCode} no existe`);
    }

    const subCategory = await this.subCategoryRepo.findOne({
      where: { code: subCategoryCode, categoryId: category.id },
    });
    if (!subCategory) {
      throw new BadRequestException(
        `La subcategoría ${subCategoryCode} no pertenece a la categoría ${categoryCode}`,
      );
    }

    return subCategory;
  }
}
