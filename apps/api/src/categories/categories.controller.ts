import { Controller, Get, Param, SetMetadata, UseGuards } from '@nestjs/common';
import { CategoriesService } from './categories.service.js';
import { JwtSecretGuard, ROLES_KEY } from '../auth/jwt-secret.guard.js';
import { UserRoleType } from '../users/user.entity.js';

const Roles = (...roles: UserRoleType[]) => SetMetadata(ROLES_KEY, roles);

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get('/')
  getCategories() {
    return this.categoriesService.getCategories();
  }

  @Get(':categoryCode/subcategories')
  @UseGuards(JwtSecretGuard)
  @Roles('admin', 'manager')
  getSubCategories(@Param('categoryCode') categoryCode: string) {
    return this.categoriesService.getSubCategoriesByCategoryCode(categoryCode);
  }
}
