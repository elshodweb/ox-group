import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterCompanyDto {
  @ApiProperty({ example: 'Bearer xyz123' })
  @IsString()
  @IsNotEmpty()
  token: string;

  @ApiProperty({ example: 'demo' })
  @IsString()
  @IsNotEmpty()
  subdomain: string;
}
