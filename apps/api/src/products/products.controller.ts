import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Req,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import { ProductsService } from './products.service.js';
import {
  JwtSecretGuard,
  JwtUserPayload,
  ROLES_KEY,
} from '../auth/jwt-secret.guard.js';
import { UserRoleType } from '../users/user.entity.js';
import { UpsertProductDto } from './dto/product.dto.js';

const Roles = (...roles: UserRoleType[]) => SetMetadata(ROLES_KEY, roles);

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get('products')
  @UseGuards(JwtSecretGuard)
  @Roles('admin', 'manager')
  getProducts() {
    return this.productsService.getProducts();
  }

  @Get('products/:id')
  @UseGuards(JwtSecretGuard)
  @Roles('admin', 'manager')
  getProduct(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.getProductById(id);
  }

  @Post('products')
  @UseGuards(JwtSecretGuard)
  @Roles('admin')
  createProduct(
    @Body() dto: UpsertProductDto,
    @Req() req: Request & { user: JwtUserPayload },
  ) {
    return this.productsService.createProduct(dto, req.user.username);
  }

  @Put('products/:id')
  @UseGuards(JwtSecretGuard)
  @Roles('admin')
  updateProductPut(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpsertProductDto,
    @Req() req: Request & { user: JwtUserPayload },
  ) {
    return this.productsService.updateProduct(id, dto, req.user.username);
  }

  @Patch('products/:id')
  @UseGuards(JwtSecretGuard)
  @Roles('admin')
  updateProductPatch(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpsertProductDto,
    @Req() req: Request & { user: JwtUserPayload },
  ) {
    return this.productsService.updateProduct(id, dto, req.user.username);
  }

  @Post('products/:id/delete')
  @UseGuards(JwtSecretGuard)
  @Roles('admin')
  deleteProduct(@Param('id', ParseIntPipe) id: number) {
    return this.productsService.deleteProduct(id);
  }
}
