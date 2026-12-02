import { Controller, Post } from '@nestjs/common';
import { CatalogService } from './catalog.service.js';

@Controller()
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Post('load')
  loadInitial() {
    return this.catalogService.loadInitialData();
  }
}
