import { Controller, Get, Query, BadRequestException } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { ManagerOnly } from '../auth/decorators/manager-only.decorator';
import { User, UserPayload } from '../auth/decorators/user.decorator';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ManagerOnly()
  @ApiOperation({ summary: 'Get products list (manager only)' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'size', required: false, type: Number })
  async getProducts(
    @User() user: UserPayload,
    @Query('page') page?: string,
    @Query('size') size?: string,
  ) {
    const pageNum = page ? parseInt(page, 10) : 1;
    const sizeNum = size ? parseInt(size, 10) : 10;

    if (isNaN(pageNum) || pageNum < 1) {
      throw new BadRequestException('Invalid page parameter');
    }

    if (isNaN(sizeNum) || sizeNum < 1) {
      throw new BadRequestException('Invalid size parameter');
    }

    if (sizeNum > 20) {
      throw new BadRequestException('Size cannot be greater than 20');
    }

    if (!user.company) {
      throw new BadRequestException('User is not associated with any company');
    }

    return this.productsService.getProducts(
      user.company.subdomain,
      pageNum,
      sizeNum,
    );
  }
}
