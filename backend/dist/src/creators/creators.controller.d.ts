import { CreatorsService } from './creators.service';
import { UpdateCreatorProfileDto, AddPlatformDto } from './dto/creator.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
export declare class CreatorsController {
    private service;
    constructor(service: CreatorsService);
    getProfile(userId: string): Promise<{
        user: {
            email: string;
            status: import(".prisma/client").$Enums.AccountStatus;
        };
        platforms: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            creatorId: string;
            platform: import(".prisma/client").$Enums.Platform;
            handle: string;
            url: string;
            followerCount: number;
            engagementRate: number;
            isConnected: boolean;
        }[];
        metrics: {
            id: string;
            updatedAt: Date;
            creatorId: string;
            totalFollowers: number;
            avgEngagementRate: number;
            totalCollaborations: number;
            completedCollabs: number;
            totalEarnings: number;
            avgResponseTime: number;
            authenticityScore: number;
        };
    } & {
        id: string;
        userId: string;
        username: string;
        displayName: string;
        bio: string | null;
        niche: string;
        location: string | null;
        avatarUrl: string | null;
        websiteUrl: string | null;
        rating: number;
        ratingCount: number;
        isVerified: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    updateProfile(userId: string, dto: UpdateCreatorProfileDto): Promise<{
        id: string;
        userId: string;
        username: string;
        displayName: string;
        bio: string | null;
        niche: string;
        location: string | null;
        avatarUrl: string | null;
        websiteUrl: string | null;
        rating: number;
        ratingCount: number;
        isVerified: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getStats(userId: string): Promise<{
        followers: number;
        engagementRate: number;
        activeCampaigns: number;
        pendingOffers: number;
        totalEarnings: number;
        authenticityScore: number;
        rating: number;
    }>;
    getCollaborations(userId: string, pagination: PaginationDto): Promise<import("../common/dto/pagination.dto").PaginatedResult<{
        campaign: {
            title: string;
            contentType: import(".prisma/client").$Enums.ContentType;
        };
        brand: {
            companyName: string;
            industry: string;
            logoUrl: string;
        };
        payments: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.PaymentStatus;
            currency: string;
            collaborationId: string;
            stripePaymentId: string | null;
            amount: number;
            releasedAt: Date | null;
            refundedAt: Date | null;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.CollaborationStatus;
        creatorId: string;
        brandId: string;
        currency: string;
        deliverables: string[];
        campaignId: string;
        agreedRate: number;
        startDate: Date;
        endDate: Date | null;
        notes: string | null;
    }>>;
    getOffers(userId: string): Promise<({
        campaign: {
            id: string;
            title: string;
            budgetMin: number;
            budgetMax: number;
            currency: string;
            deadline: Date;
            brand: {
                companyName: string;
                logoUrl: string;
            };
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: import(".prisma/client").$Enums.ApplicationStatus;
        creatorId: string;
        campaignId: string;
        message: string | null;
        proposedRate: number | null;
    })[]>;
    addPlatform(userId: string, dto: AddPlatformDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        creatorId: string;
        platform: import(".prisma/client").$Enums.Platform;
        handle: string;
        url: string;
        followerCount: number;
        engagementRate: number;
        isConnected: boolean;
    }>;
    removePlatform(userId: string, platformId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        creatorId: string;
        platform: import(".prisma/client").$Enums.Platform;
        handle: string;
        url: string;
        followerCount: number;
        engagementRate: number;
        isConnected: boolean;
    }>;
    getPublicProfile(username: string): Promise<{
        platforms: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            creatorId: string;
            platform: import(".prisma/client").$Enums.Platform;
            handle: string;
            url: string;
            followerCount: number;
            engagementRate: number;
            isConnected: boolean;
        }[];
        metrics: {
            id: string;
            updatedAt: Date;
            creatorId: string;
            totalFollowers: number;
            avgEngagementRate: number;
            totalCollaborations: number;
            completedCollabs: number;
            totalEarnings: number;
            avgResponseTime: number;
            authenticityScore: number;
        };
        collaborations: ({
            campaign: {
                title: string;
            };
            brand: {
                companyName: string;
                logoUrl: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: import(".prisma/client").$Enums.CollaborationStatus;
            creatorId: string;
            brandId: string;
            currency: string;
            deliverables: string[];
            campaignId: string;
            agreedRate: number;
            startDate: Date;
            endDate: Date | null;
            notes: string | null;
        })[];
    } & {
        id: string;
        userId: string;
        username: string;
        displayName: string;
        bio: string | null;
        niche: string;
        location: string | null;
        avatarUrl: string | null;
        websiteUrl: string | null;
        rating: number;
        ratingCount: number;
        isVerified: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
