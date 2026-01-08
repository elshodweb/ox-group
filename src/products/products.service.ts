import { Injectable, BadRequestException } from '@nestjs/common';
import { OxApiService } from '../ox-api/ox-api.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProductsService {
  constructor(
    private oxApiService: OxApiService,
    private prisma: PrismaService,
  ) {}

  async getProducts(subdomain: string, page: number, size: number) {
    // Get company to verify it exists and get token
    const company = await this.prisma.company.findUnique({
      where: { subdomain },
    });

    if (!company) {
      throw new BadRequestException('Company not found');
    }

    if (!company.token) {
      throw new BadRequestException(
        'Company token is not available. Please register the company first.',
      );
    }

    return this.oxApiService.getVariations(
      subdomain,
      company.token,
      page,
      size,
    );
  }
}
