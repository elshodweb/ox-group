import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { Role } from '../../generated/prisma/enums';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto) {
    const { email } = loginDto;
    
    // Create user if not exists
    let user = await this.prisma.user.findUnique({
      where: { email },
    });
    console.log(123123);

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          email,
          role: Role.MANAGER,
        },
      });
    }
    
    // Generate OTP (6 digits)
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Delete old OTPs for this email
    await this.prisma.otp.deleteMany({
      where: { email },
    });

    // Create new OTP
    await this.prisma.otp.create({
      data: {
        email,
        code: otp,
        expiresAt,
      },
    });

    return { otp };
  }

  async verifyOtp(verifyOtpDto: VerifyOtpDto) {
    const { email, otp } = verifyOtpDto;

    const otpRecord = await this.prisma.otp.findFirst({
      where: {
        email,
        code: otp,
        expiresAt: {
          gte: new Date(),
        },
      },
    });

    if (!otpRecord) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    // Delete used OTP
    await this.prisma.otp.delete({
      where: { id: otpRecord.id },
    });

    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { company: true },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      companyId: user.companyId,
    };

    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
