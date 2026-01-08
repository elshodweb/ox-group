import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { OxApiService } from '../ox-api/ox-api.service';
import { RegisterCompanyDto } from './dto/register-company.dto';
import { Role } from '../../generated/prisma/enums';

@Injectable()
export class CompanyService {
  constructor(
    private prisma: PrismaService,
    private oxApiService: OxApiService,
  ) {}

  async registerCompany(userId: string, registerCompanyDto: RegisterCompanyDto) {
    const { token, subdomain } = registerCompanyDto;

    // Validate token with OX API
    try {
      await this.oxApiService.validateToken(subdomain, token);
    } catch (error) {
      throw new BadRequestException('Invalid token or subdomain');
    }

    // Check if company exists
    let company = await this.prisma.company.findUnique({
      where: { subdomain },
    });

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!company) {
      // Create company and assign admin role
      company = await this.prisma.company.create({
        data: {
          subdomain,
          token: token.startsWith('Bearer ') ? token : `Bearer ${token}`,
          users: {
            connect: { id: userId },
          },
        },
      });

      await this.prisma.user.update({
        where: { id: userId },
        data: {
          role: Role.ADMIN,
          companyId: company.id,
        },
      });

      return {
        message: 'Company created and you are assigned as admin',
        company,
      };
    } else {
      // Company exists, assign as manager
      await this.prisma.user.update({
        where: { id: userId },
        data: {
          companyId: company.id,
          role: Role.MANAGER,
        },
      });

      return {
        message: 'Company exists, you are assigned as manager',
        company,
      };
    }
  }

  async deleteCompany(userId: string, companyId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { company: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role !== Role.ADMIN) {
      throw new ForbiddenException('Only admins can delete companies');
    }

    if (user.companyId !== companyId) {
      throw new ForbiddenException(
        'You can only delete your own company',
      );
    }

    await this.prisma.company.delete({
      where: { id: companyId },
    });

    return { message: 'Company deleted successfully' };
  }
}
