import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateCampaignDto, UpdateCampaignDto, ApplyToCampaignDto } from './dto/campaign.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
export declare class CampaignsService {
    private prisma;
    private notifications;
    constructor(prisma: PrismaService, notifications: NotificationsService);
    create(userId: string, dto: CreateCampaignDto): Promise<{
        id: string;
        status: import(".prisma/client").$Enums.CampaignStatus;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        budgetMin: number;
        budgetMax: number;
        brandId: string;
        niche: string;
        platforms: import(".prisma/client").$Enums.Platform[];
        title: string;
        currency: string;
        deadline: Date;
        contentType: import(".prisma/client").$Enums.ContentType;
        requirements: string | null;
        deliverables: string[];
        targetLocation: string | null;
        publishedAt: Date | null;
        completedAt: Date | null;
    }>;
    findAll(pagination: PaginationDto, filters?: any): Promise<import("../common/dto/pagination.dto").PaginatedResult<{
        brand: {
            companyName: string;
            logoUrl: string;
            isVerified: boolean;
        };
        _count: {
            applications: number;
        };
    } & {
        id: string;
        status: import(".prisma/client").$Enums.CampaignStatus;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        budgetMin: number;
        budgetMax: number;
        brandId: string;
        niche: string;
        platforms: import(".prisma/client").$Enums.Platform[];
        title: string;
        currency: string;
        deadline: Date;
        contentType: import(".prisma/client").$Enums.ContentType;
        requirements: string | null;
        deliverables: string[];
        targetLocation: string | null;
        publishedAt: Date | null;
        completedAt: Date | null;
    }>>;
    findOne(id: string): Promise<{
        brand: {
            companyName: string;
            industry: string;
            logoUrl: string;
            isVerified: boolean;
        };
        _count: {
            collaborations: number;
            applications: number;
        };
    } & {
        id: string;
        status: import(".prisma/client").$Enums.CampaignStatus;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        budgetMin: number;
        budgetMax: number;
        brandId: string;
        niche: string;
        platforms: import(".prisma/client").$Enums.Platform[];
        title: string;
        currency: string;
        deadline: Date;
        contentType: import(".prisma/client").$Enums.ContentType;
        requirements: string | null;
        deliverables: string[];
        targetLocation: string | null;
        publishedAt: Date | null;
        completedAt: Date | null;
    }>;
    update(userId: string, campaignId: string, dto: UpdateCampaignDto): Promise<{
        id: string;
        status: import(".prisma/client").$Enums.CampaignStatus;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        budgetMin: number;
        budgetMax: number;
        brandId: string;
        niche: string;
        platforms: import(".prisma/client").$Enums.Platform[];
        title: string;
        currency: string;
        deadline: Date;
        contentType: import(".prisma/client").$Enums.ContentType;
        requirements: string | null;
        deliverables: string[];
        targetLocation: string | null;
        publishedAt: Date | null;
        completedAt: Date | null;
    }>;
    delete(userId: string, campaignId: string): Promise<{
        id: string;
        status: import(".prisma/client").$Enums.CampaignStatus;
        createdAt: Date;
        updatedAt: Date;
        description: string;
        budgetMin: number;
        budgetMax: number;
        brandId: string;
        niche: string;
        platforms: import(".prisma/client").$Enums.Platform[];
        title: string;
        currency: string;
        deadline: Date;
        contentType: import(".prisma/client").$Enums.ContentType;
        requirements: string | null;
        deliverables: string[];
        targetLocation: string | null;
        publishedAt: Date | null;
        completedAt: Date | null;
    }>;
    apply(userId: string, campaignId: string, dto: ApplyToCampaignDto): Promise<{
        id: string;
        status: import(".prisma/client").$Enums.ApplicationStatus;
        createdAt: Date;
        updatedAt: Date;
        creatorId: string;
        message: string | null;
        campaignId: string;
        proposedRate: number | null;
    }>;
    getApplications(userId: string, campaignId: string): Promise<({
        creator: {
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
        };
    } & {
        id: string;
        status: import(".prisma/client").$Enums.ApplicationStatus;
        createdAt: Date;
        updatedAt: Date;
        creatorId: string;
        message: string | null;
        campaignId: string;
        proposedRate: number | null;
    })[]>;
    respondApplication(userId: string, applicationId: string, action: 'accept' | 'reject'): Promise<{
        id: string;
        status: import(".prisma/client").$Enums.ApplicationStatus;
        createdAt: Date;
        updatedAt: Date;
        creatorId: string;
        message: string | null;
        campaignId: string;
        proposedRate: number | null;
    }>;
}
