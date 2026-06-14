"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../prisma/prisma.service");
const email_service_1 = require("../email/email.service");
const redis_service_1 = require("../redis/redis.service");
const bcrypt = require("bcryptjs");
const uuid_1 = require("uuid");
const client_1 = require("@prisma/client");
let AuthService = class AuthService {
    constructor(prisma, jwt, config, email, redis) {
        this.prisma = prisma;
        this.jwt = jwt;
        this.config = config;
        this.email = email;
        this.redis = redis;
    }
    async register(dto) {
        const exists = await this.prisma.user.findUnique({ where: { email: dto.email } });
        if (exists)
            throw new common_1.ConflictException('Email already registered');
        const passwordHash = await bcrypt.hash(dto.password, 12);
        const emailVerifyToken = (0, uuid_1.v4)();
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
    async login(dto) {
        const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
        if (!user)
            throw new common_1.UnauthorizedException('Invalid credentials');
        const valid = await bcrypt.compare(dto.password, user.passwordHash);
        if (!valid)
            throw new common_1.UnauthorizedException('Invalid credentials');
        if (!user.isEmailVerified)
            throw new common_1.UnauthorizedException('Please verify your email first');
        if (user.status === 'SUSPENDED')
            throw new common_1.UnauthorizedException('Account suspended');
        if (user.status === 'PENDING')
            throw new common_1.UnauthorizedException('Account pending approval');
        const tokens = await this.generateTokens(user.id, user.email, user.role);
        await this.updateRefreshToken(user.id, tokens.refreshToken);
        const profile = await this.getProfile(user);
        return { user: { id: user.id, email: user.email, role: user.role, status: user.status }, profile, ...tokens };
    }
    async refresh(userId, incomingRefreshToken) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user?.refreshToken)
            throw new common_1.UnauthorizedException('Access denied');
        const matches = await bcrypt.compare(incomingRefreshToken, user.refreshToken);
        if (!matches)
            throw new common_1.UnauthorizedException('Refresh token mismatch');
        const tokens = await this.generateTokens(user.id, user.email, user.role);
        await this.updateRefreshToken(user.id, tokens.refreshToken);
        return tokens;
    }
    async logout(userId) {
        await this.prisma.user.update({ where: { id: userId }, data: { refreshToken: null } });
        return { message: 'Logged out successfully' };
    }
    async verifyEmail(token) {
        const user = await this.prisma.user.findFirst({ where: { emailVerifyToken: token } });
        if (!user)
            throw new common_1.BadRequestException('Invalid or expired verification token');
        await this.prisma.user.update({
            where: { id: user.id },
            data: { isEmailVerified: true, emailVerifyToken: null },
        });
        return { message: 'Email verified successfully' };
    }
    async sendOtp(email, purpose) {
        const user = await this.prisma.user.findUnique({ where: { email } });
        if (!user)
            throw new common_1.NotFoundException('No account found with this email');
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
        await this.prisma.otpCode.deleteMany({ where: { email, purpose } });
        await this.prisma.otpCode.create({ data: { email, code: otp, purpose, expiresAt } });
        await this.email.sendOtpEmail(email, otp, purpose);
        return { message: 'OTP sent to your email' };
    }
    async verifyOtp(dto) {
        const record = await this.prisma.otpCode.findFirst({
            where: { email: dto.email, code: dto.otp, purpose: dto.purpose, usedAt: null },
        });
        if (!record)
            throw new common_1.BadRequestException('Invalid OTP');
        if (record.expiresAt < new Date())
            throw new common_1.BadRequestException('OTP has expired');
        await this.prisma.otpCode.update({ where: { id: record.id }, data: { usedAt: new Date() } });
        if (dto.purpose === 'admin-login') {
            const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
            if (!user || user.role !== client_1.Role.ADMIN)
                throw new common_1.UnauthorizedException('Not an admin account');
            const tokens = await this.generateTokens(user.id, user.email, user.role);
            await this.updateRefreshToken(user.id, tokens.refreshToken);
            return { verified: true, ...tokens, user: { id: user.id, email: user.email, role: user.role } };
        }
        return { verified: true };
    }
    async forgotPassword(dto) {
        const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
        if (!user)
            return { message: 'If that email exists, a reset link has been sent.' };
        const token = (0, uuid_1.v4)();
        await this.redis.set(`reset:${token}`, user.id, 3600);
        await this.email.sendPasswordResetEmail(user.email, token);
        return { message: 'If that email exists, a reset link has been sent.' };
    }
    async resetPassword(dto) {
        const userId = await this.redis.get(`reset:${dto.token}`);
        if (!userId)
            throw new common_1.BadRequestException('Invalid or expired reset token');
        const passwordHash = await bcrypt.hash(dto.newPassword, 12);
        await this.prisma.user.update({ where: { id: userId }, data: { passwordHash, refreshToken: null } });
        await this.redis.del(`reset:${dto.token}`);
        return { message: 'Password reset successfully' };
    }
    async me(userId) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        const profile = await this.getProfile(user);
        return { id: user.id, email: user.email, role: user.role, status: user.status, profile };
    }
    async loginOrRegisterOAuth(data) {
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
                    email: data.email,
                    passwordHash: await bcrypt.hash((0, uuid_1.v4)(), 12),
                    role: client_1.Role.CREATOR,
                    status: client_1.AccountStatus.APPROVED,
                    isEmailVerified: true,
                    creatorProfile: {
                        create: {
                            displayName: data.displayName || base,
                            username,
                            niche: 'General',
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
    async generateTokens(userId, email, role) {
        const [accessToken, refreshToken] = await Promise.all([
            this.jwt.signAsync({ sub: userId, email, role }, { secret: this.config.get('JWT_ACCESS_SECRET'), expiresIn: this.config.get('JWT_ACCESS_EXPIRES', '15m') }),
            this.jwt.signAsync({ sub: userId, email, role }, { secret: this.config.get('JWT_REFRESH_SECRET'), expiresIn: this.config.get('JWT_REFRESH_EXPIRES', '7d') }),
        ]);
        return { accessToken, refreshToken };
    }
    async updateRefreshToken(userId, refreshToken) {
        const hashed = await bcrypt.hash(refreshToken, 12);
        await this.prisma.user.update({ where: { id: userId }, data: { refreshToken: hashed } });
    }
    async getProfile(user) {
        if (user.role === client_1.Role.CREATOR) {
            return this.prisma.creatorProfile.findUnique({
                where: { userId: user.id },
                include: { platforms: true, metrics: true },
            });
        }
        if (user.role === client_1.Role.BRAND) {
            return this.prisma.brandProfile.findUnique({
                where: { userId: user.id },
                include: { metrics: true },
            });
        }
        return null;
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService,
        config_1.ConfigService,
        email_service_1.EmailService,
        redis_service_1.RedisService])
], AuthService);
//# sourceMappingURL=auth.service.js.map