import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { EmailService } from '../email/email.service';
import { RedisService } from '../redis/redis.service';
import {
  ConflictException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';

jest.mock('bcryptjs');
const bcryptMock = bcrypt as jest.Mocked<typeof bcrypt>;

const mockPrisma = {
  user: {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  creatorProfile: { findUnique: jest.fn() },
  brandProfile: { findUnique: jest.fn() },
  otpCode: {
    findFirst: jest.fn(),
    create: jest.fn(),
    deleteMany: jest.fn(),
    update: jest.fn(),
  },
};

const mockJwt = {
  signAsync: jest.fn(),
};

const mockConfig = {
  get: jest.fn((key: string, fallback?: string) => fallback ?? 'test-secret'),
};

const mockEmail = {
  sendVerificationEmail: jest.fn(),
  sendOtpEmail: jest.fn(),
  sendPasswordResetEmail: jest.fn(),
};

const mockRedis = {
  set: jest.fn(),
  get: jest.fn(),
  del: jest.fn(),
};

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: JwtService, useValue: mockJwt },
        { provide: ConfigService, useValue: mockConfig },
        { provide: EmailService, useValue: mockEmail },
        { provide: RedisService, useValue: mockRedis },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);

    jest.clearAllMocks();
  });

  // ── register ─────────────────────────────────────────────────────────

  describe('register()', () => {
    const registerDto = {
      email: 'test@example.com',
      password: 'password123',
      role: 'CREATOR' as any,
    };

    it('returns success message on valid registration', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      (bcryptMock.hash as jest.Mock).mockResolvedValue('hashed_password');
      mockPrisma.user.create.mockResolvedValue({ id: 'user-1', email: registerDto.email });
      mockEmail.sendVerificationEmail.mockResolvedValue(undefined);

      const result = await service.register(registerDto);

      expect(result.message).toMatch(/verify your email/i);
      expect(mockPrisma.user.create).toHaveBeenCalledTimes(1);
      expect(mockEmail.sendVerificationEmail).toHaveBeenCalledWith(
        registerDto.email,
        expect.any(String),
      );
    });

    it('throws ConflictException when email already registered', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ id: 'existing-user' });

      await expect(service.register(registerDto)).rejects.toThrow(ConflictException);
      expect(mockPrisma.user.create).not.toHaveBeenCalled();
    });
  });

  // ── login ─────────────────────────────────────────────────────────────

  describe('login()', () => {
    const loginDto = { email: 'user@example.com', password: 'correctpassword' };

    const baseUser = {
      id: 'user-1',
      email: 'user@example.com',
      passwordHash: 'hashed',
      role: 'CREATOR',
      status: 'APPROVED',
      isEmailVerified: true,
      refreshToken: null,
    };

    beforeEach(() => {
      mockJwt.signAsync.mockResolvedValue('token');
      mockPrisma.user.update.mockResolvedValue({});
      mockPrisma.creatorProfile.findUnique.mockResolvedValue(null);
    });

    it('returns tokens and user on successful login', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(baseUser);
      (bcryptMock.compare as jest.Mock).mockResolvedValueOnce(true); // password check
      (bcryptMock.hash as jest.Mock).mockResolvedValue('hashed_refresh');

      const result = await service.login(loginDto);

      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
      expect(result.user.email).toBe(baseUser.email);
    });

    it('throws UnauthorizedException when email not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });

    it('throws UnauthorizedException when password is wrong', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(baseUser);
      (bcryptMock.compare as jest.Mock).mockResolvedValueOnce(false);

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });

    it('throws UnauthorizedException when email is not verified', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ ...baseUser, isEmailVerified: false });
      (bcryptMock.compare as jest.Mock).mockResolvedValueOnce(true);

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });

    it('throws UnauthorizedException when account is SUSPENDED', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ ...baseUser, status: 'SUSPENDED' });
      (bcryptMock.compare as jest.Mock).mockResolvedValueOnce(true);

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });

    it('throws UnauthorizedException when account is PENDING', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ ...baseUser, status: 'PENDING' });
      (bcryptMock.compare as jest.Mock).mockResolvedValueOnce(true);

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });
  });

  // ── verifyOtp ─────────────────────────────────────────────────────────

  describe('verifyOtp()', () => {
    const validDto = { email: 'user@example.com', otp: '123456', purpose: 'password-reset' };

    const validRecord = {
      id: 'otp-1',
      email: 'user@example.com',
      code: '123456',
      purpose: 'password-reset',
      usedAt: null,
      expiresAt: new Date(Date.now() + 60_000), // 1 minute in future
    };

    it('returns { verified: true } for a valid OTP', async () => {
      mockPrisma.otpCode.findFirst.mockResolvedValue(validRecord);
      mockPrisma.otpCode.update.mockResolvedValue({});

      const result = await service.verifyOtp(validDto);

      expect(result.verified).toBe(true);
      expect(mockPrisma.otpCode.update).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: validRecord.id } }),
      );
    });

    it('throws BadRequestException for an invalid OTP', async () => {
      mockPrisma.otpCode.findFirst.mockResolvedValue(null);

      await expect(service.verifyOtp(validDto)).rejects.toThrow(BadRequestException);
    });

    it('throws BadRequestException for an expired OTP', async () => {
      const expiredRecord = { ...validRecord, expiresAt: new Date(Date.now() - 60_000) };
      mockPrisma.otpCode.findFirst.mockResolvedValue(expiredRecord);

      await expect(service.verifyOtp(validDto)).rejects.toThrow(BadRequestException);
    });

    it('returns tokens when purpose is admin-login', async () => {
      const adminDto = { email: 'admin@example.com', otp: '654321', purpose: 'admin-login' };
      const adminRecord = { ...validRecord, purpose: 'admin-login', email: adminDto.email, code: adminDto.otp };
      const adminUser = {
        id: 'admin-1',
        email: adminDto.email,
        role: 'ADMIN',
        refreshToken: null,
      };

      mockPrisma.otpCode.findFirst.mockResolvedValue(adminRecord);
      mockPrisma.otpCode.update.mockResolvedValue({});
      mockPrisma.user.findUnique.mockResolvedValue(adminUser);
      mockJwt.signAsync.mockResolvedValue('admin-token');
      (bcryptMock.hash as jest.Mock).mockResolvedValue('hashed_refresh');
      mockPrisma.user.update.mockResolvedValue({});

      const result = await service.verifyOtp(adminDto);

      expect(result.verified).toBe(true);
      expect(result.accessToken).toBeDefined();
      expect(result.user.role).toBe('ADMIN');
    });
  });

  // ── refresh ───────────────────────────────────────────────────────────

  describe('refresh()', () => {
    it('returns new tokens for a valid refresh token', async () => {
      const userId = 'user-1';
      const incomingToken = 'valid-refresh-token';
      const storedUser = {
        id: userId,
        email: 'user@example.com',
        role: 'CREATOR',
        refreshToken: 'hashed-refresh-token',
      };

      mockPrisma.user.findUnique.mockResolvedValue(storedUser);
      (bcryptMock.compare as jest.Mock).mockResolvedValueOnce(true);
      mockJwt.signAsync.mockResolvedValue('new-access-token');
      (bcryptMock.hash as jest.Mock).mockResolvedValue('new-hashed-refresh');
      mockPrisma.user.update.mockResolvedValue({});

      const result = await service.refresh(userId, incomingToken);

      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
    });

    it('throws UnauthorizedException when refresh token does not match', async () => {
      const storedUser = {
        id: 'user-1',
        email: 'user@example.com',
        role: 'CREATOR',
        refreshToken: 'hashed-token',
      };

      mockPrisma.user.findUnique.mockResolvedValue(storedUser);
      (bcryptMock.compare as jest.Mock).mockResolvedValueOnce(false);

      await expect(service.refresh('user-1', 'wrong-token')).rejects.toThrow(UnauthorizedException);
    });

    it('throws UnauthorizedException when user has no stored refresh token', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ id: 'user-1', refreshToken: null });

      await expect(service.refresh('user-1', 'any-token')).rejects.toThrow(UnauthorizedException);
    });
  });
});
