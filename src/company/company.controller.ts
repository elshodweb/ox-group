import {
  Controller,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CompanyService } from './company.service';
import { RegisterCompanyDto } from './dto/register-company.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminOnly } from '../auth/decorators/admin-only.decorator';
import { User, UserPayload } from '../auth/decorators/user.decorator';

@ApiTags('company')
@Controller()
export class CompanyController {
  constructor(private readonly companyService: CompanyService) {}

  @Post('register-company')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Register a company with OX API' })
  async registerCompany(
    @User() user: UserPayload,
    @Body() registerCompanyDto: RegisterCompanyDto,
  ) {
    return this.companyService.registerCompany(user.id, registerCompanyDto);
  }

  @Delete('company/:id')
  @AdminOnly()
  @ApiOperation({ summary: 'Delete a company (admin only)' })
  async deleteCompany(
    @User() user: UserPayload,
    @Param('id') id: string,
  ) {
    return this.companyService.deleteCompany(user.id, id);
  }
}
