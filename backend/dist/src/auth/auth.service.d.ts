import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';
import { RedisService } from '../redis/redis.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
export declare class AuthService {
    private prisma;
    private jwt;
    private config;
    private email;
    private redis;
    constructor(prisma: PrismaService, jwt: JwtService, config: ConfigService, email: EmailService, redis: RedisService);
    register(dto: RegisterDto): Promise<{
        message: string;
    }>;
    login(dto: LoginDto): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            email: string;
            role: import(".prisma/client").$Enums.Role;
            status: "APPROVED" | "REJECTED";
        };
        profile: ({
            metrics: {
                id: string;
                updatedAt: Date;
                completedCollabs: number;
                creatorId: string;
                totalFollowers: number;
                avgEngagementRate: number;
                totalCollaborations: number;
                totalEarnings: number;
                avgResponseTime: number;
                authenticityScore: number;
            };
            platforms: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                platform: import(".prisma/client").$Enums.Platform;
                handle: string;
                url: string;
                followerCount: number;
                engagementRate: number;
                isConnected: boolean;
                creatorId: string;
            }[];
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            websiteUrl: string | null;
            location: string | null;
            isVerified: boolean;
            userId: string;
            displayName: string;
            username: string;
            bio: string | null;
            niche: string;
            avatarUrl: string | null;
            rating: number;
            ratingCount: number;
        }) | ({
            metrics: {
                id: string;
                updatedAt: Date;
                totalCampaigns: number;
                activeCampaigns: number;
                totalSpend: number;
                totalReach: number;
                avgEngagement: number;
                completedCollabs: number;
                brandId: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            companyName: string;
            industry: string;
            description: string | null;
            logoUrl: string | null;
            websiteUrl: string | null;
            location: string | null;
            budgetMin: number;
            budgetMax: number;
            isVerified: boolean;
            userId: string;
        });
    }>;
    refresh(userId: string, incomingRefreshToken: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    logout(userId: string): Promise<{
        message: string;
    }>;
    verifyEmail(token: string): Promise<{
        message: string;
    }>;
    sendOtp(email: string, purpose: string): Promise<{
        message: string;
    }>;
    verifyOtp(dto: VerifyOtpDto): Promise<{
        user: {
            id: string;
            email: string;
            role: "ADMIN";
        };
        accessToken: string;
        refreshToken: string;
        verified: boolean;
    } | {
        verified: boolean;
    }>;
    forgotPassword(dto: ForgotPasswordDto): Promise<{
        message: string;
    }>;
    resetPassword(dto: ResetPasswordDto): Promise<{
        message: string;
    }>;
    me(userId: string): Promise<{
        id: string;
        email: string;
        role: import(".prisma/client").$Enums.Role;
        status: import(".prisma/client").$Enums.AccountStatus;
        profile: ({
            metrics: {
                id: string;
                updatedAt: Date;
                completedCollabs: number;
                creatorId: string;
                totalFollowers: number;
                avgEngagementRate: number;
                totalCollaborations: number;
                totalEarnings: number;
                avgResponseTime: number;
                authenticityScore: number;
            };
            platforms: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                platform: import(".prisma/client").$Enums.Platform;
                handle: string;
                url: string;
                followerCount: number;
                engagementRate: number;
                isConnected: boolean;
                creatorId: string;
            }[];
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            websiteUrl: string | null;
            location: string | null;
            isVerified: boolean;
            userId: string;
            displayName: string;
            username: string;
            bio: string | null;
            niche: string;
            avatarUrl: string | null;
            rating: number;
            ratingCount: number;
        }) | ({
            metrics: {
                id: string;
                updatedAt: Date;
                totalCampaigns: number;
                activeCampaigns: number;
                totalSpend: number;
                totalReach: number;
                avgEngagement: number;
                completedCollabs: number;
                brandId: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            companyName: string;
            industry: string;
            description: string | null;
            logoUrl: string | null;
            websiteUrl: string | null;
            location: string | null;
            budgetMin: number;
            budgetMax: number;
            isVerified: boolean;
            userId: string;
        });
    }>;
    loginOrRegisterOAuth(data: {
        email: string;
        displayName: string;
        avatarUrl?: string;
        provider: string;
    }): Promise<{
        accessToken: string;
        refreshToken: string;
        id: string;
        email: string;
        passwordHash: string;
        role: import(".prisma/client").$Enums.Role;
        status: import(".prisma/client").$Enums.AccountStatus;
        isEmailVerified: boolean;
        emailVerifyToken: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    private generateTokens;
    private updateRefreshToken;
    private getProfile;
}
