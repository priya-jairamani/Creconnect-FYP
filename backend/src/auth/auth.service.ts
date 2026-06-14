import {
  Injectable, BadRequestException, UnauthorizedException,
  ConflictException, NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';
import { RedisService } from '../redis/redis.service';
import * as bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { Role, AccountStatus } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private config: ConfigService,
    private email: EmailService,
    private redis: RedisService,
  ) {}

  // ── Register ────────────────────────────────────────────────────────
  async register(dto: RegisterDto) {
    const exists = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (exists) throw new ConflictException('Email already registered');

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const emailVerifyToken = uuid();

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        role: dto.role,
        emailVerifyToken,
      },
    });

    await this.email.sendVerificationEmail(user.email, emailVerifyToken);

    return { message: 'Registration successful. Please verify your email.' };
  }

  // ── Login ───────────────────────────────────────────────────────────
  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    if (!user.isEmailVerified) throw new UnauthorizedException('Please verify your email first');
    if (user.status === 'SUSPENDED') throw new UnauthorizedException('Account suspended');
    if (user.status === 'PENDING') throw new UnauthorizedException('Account pending approval');

    const tokens = await this.generateTokens(user.id, user.email, user.role);
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    const profile = await this.getProfile(user);

    return { user: { id: user.id, email: user.email, role: user.role, status: user.status }, profile, ...tokens };
  }

  // ── Refresh ─────────────────────────────────────────────────────────
  async refresh(userId: string, incomingRefreshToken: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.refreshToken) throw new UnauthorizedException('Access denied');

    const matches = await bcrypt.compare(incomingRefreshToken, user.refreshToken);
    if (!matches) throw new UnauthorizedException('Refresh token mismatch');

    const tokens = await this.generateTokens(user.id, user.email, user.role);
    await this.updateRefreshToken(user.id, tokens.refreshToken);
    return tokens;
  }

  // ── Logout ──────────────────────────────────────────────────────────
  async logout(userId: string) {
    await this.prisma.user.update({ where: { id: userId }, data: { refreshToken: null } });
    return { message: 'Logged out successfully' };
  }

  // ── Verify Email ────────────────────────────────────────────────────
  async verifyEmail(token: string) {
    const user = await this.prisma.user.findFirst({ where: { emailVerifyToken: token } });
    if (!user) throw new BadRequestException('Invalid or expired verification token');

    await this.prisma.user.update({
      where: { id: user.id },
      data: { isEmailVerified: true, emailVerifyToken: null },
    });

    return { message: 'Email verified successfully' };
  }

  // ── Send OTP ────────────────────────────────────────────────────────
  async sendOtp(email: string, purpose: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new NotFoundException('No account found with this email');

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // Invalidate any existing OTPs for this email+purpose
    await this.prisma.otpCode.deleteMany({ where: { email, purpose } });

    await this.prisma.otpCode.create({ data: { email, code: otp, purpose, expiresAt } });
    await this.email.sendOtpEmail(email, otp, purpose);

    return { message: 'OTP sent to your email' };
  }

  // ── Verify OTP ──────────────────────────────────────────────────────
  async verifyOtp(dto: VerifyOtpDto) {
    const record = await this.prisma.otpCode.findFirst({
      where: { email: dto.email, code: dto.otp, purpose: dto.purpose, usedAt: null },
    });

    if (!record) throw new BadRequestException('Invalid OTP');
    if (record.expiresAt < new Date()) throw new BadRequestException('OTP has expired');

    await this.prisma.otpCode.update({ where: { id: record.id }, data: { usedAt: new Date() } });

    // For admin login, issue tokens directly
    if (dto.purpose === 'admin-login') {
      const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
      if (!user || user.role !== Role.ADMIN) throw new UnauthorizedException('Not an admin account');
      const tokens = await this.generateTokens(user.id, user.email, user.role);
      await this.updateRefreshToken(user.id, tokens.refreshToken);
      return { verified: true, ...tokens, user: { id: user.id, email: user.email, role: user.role } };
    }

    return { verified: true };
  }

  // ── Forgot Password ─────────────────────────────────────────────────
  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) return { message: 'If that email exists, a reset link has been sent.' };

    const token = uuid();
    await this.redis.set(`reset:${token}`, user.id, 3600); // 1 hour TTL
    await this.email.sendPasswordResetEmail(user.email, token);

    return { message: 'If that email exists, a reset link has been sent.' };
  }

  // ── Reset Password ──────────────────────────────────────────────────
  async resetPassword(dto: ResetPasswordDto) {
    const userId = await this.redis.get(`reset:${dto.token}`);
    if (!userId) throw new BadRequestException('Invalid or expired reset token');

    const passwordHash = await bcrypt.hash(dto.newPassword, 12);
    await this.prisma.user.update({ where: { id: userId }, data: { passwordHash, refreshToken: null } });
    await this.redis.del(`reset:${dto.token}`);

    return { message: 'Password reset successfully' };
  }

  // ── Me (current user) ───────────────────────────────────────────────
  async me(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    const profile = await this.getProfile(user);
    return { id: user.id, email: user.email, role: user.role, status: user.status, profile };
  }

  // ── OAuth (Google / Facebook) ────────────────────────────────────────────
  async loginOrRegisterOAuth(data: {
    email: string;
    displayName: string;
    avatarUrl?: string;
    provider: string;
  }) {
    let user = await this.prisma.user.findUnique({ where: { email: data.email } });

    if (!user) {
      const base = data.email.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '').toLowerCase();
      let username = base;
      let n = 1;
      while (await this.prisma.creatorProfile.findUnique({ where: { username } })) {
        username = `${base}${n++}`;
      }

      user = await this.prisma.user.create({
        data: {
          email:           data.email,
          passwordHash:    await bcrypt.hash(uuid(), 12),
          role:            Role.CREATOR,
          status:          AccountStatus.APPROVED,
          isEmailVerified: true,
          creatorProfile: {
            create: {
              displayName: data.displayName || base,
              username,
              niche:     'General',
              avatarUrl: data.avatarUrl,
            },
          },
        },
      });
    }

    const tokens = await this.generateTokens(user.id, user.email, user.role);
    await this.updateRefreshToken(user.id, tokens.refreshToken);
    return { ...user, ...tokens };
  }

  // ── Private helpers ──────────────────────────────────────────────────
  private async generateTokens(userId: string, email: string, role: string) {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(
        { sub: userId, email, role },
        { secret: this.config.get('JWT_ACCESS_SECRET'), expiresIn: this.config.get('JWT_ACCESS_EXPIRES', '15m') },
      ),
      this.jwt.signAsync(
        { sub: userId, email, role },
        { secret: this.config.get('JWT_REFRESH_SECRET'), expiresIn: this.config.get('JWT_REFRESH_EXPIRES', '7d') },
      ),
    ]);
    return { accessToken, refreshToken };
  }

  private async updateRefreshToken(userId: string, refreshToken: string) {
    const hashed = await bcrypt.hash(refreshToken, 12);
    await this.prisma.user.update({ where: { id: userId }, data: { refreshToken: hashed } });
  }

  private async getProfile(user: any) {
    if (user.role === Role.CREATOR) {
      return this.prisma.creatorProfile.findUnique({
        where: { userId: user.id },
        include: { platforms: true, metrics: true },
      });
    }
    if (user.role === Role.BRAND) {
      return this.prisma.brandProfile.findUnique({
        where: { userId: user.id },
        include: { metrics: true },
      });
    }
    return null;
  }
}
