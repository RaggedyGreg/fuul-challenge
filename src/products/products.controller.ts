import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  findAll() {
    return this.productsService.findAll();
  }

  @Get(':code')
  async findOne(@Param('code') code: string) {
    const product = await this.productsService.findOne(code);
    if (!product) throw new NotFoundException(`Product "${code.toUpperCase()}" not found`);
    return product;
  }
}
