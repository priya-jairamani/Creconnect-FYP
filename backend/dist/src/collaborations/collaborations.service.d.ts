import { PrismaService } from '../prisma/prisma.service';
import { CollaborationStatus } from '@prisma/client';
import { CreateMilestoneDto, SubmitContentDto } from './dto/collaboration.dto';
export declare class CollaborationsService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(userId: string): Promise<({
        brand: {
            id: string;
            companyName: string;
            industry: string;
            logoUrl: string;
        };
        creator: {
            id: string;
            displayName: string;
            username: string;
            niche: string;
            avatarUrl: string;
        };
        _count: {
            contentItems: number;
            payments: number;
        };
        campaign: {
            id: string;
            status: import(".prisma/client").$Enums.CampaignStatus;
            niche: string;
            title: string;
            deadline: Date;
            contentType: import(".prisma/client").$Enums.ContentType;
        };
        milestones: {
            id: string;
            createdAt: Date;
            description: string | null;
            title: string;
            completedAt: Date | null;
            collaborationId: string;
            amount: number;
            dueDate: Date;
            isCompleted: boolean;
        }[];
    } & {
        id: string;
        status: import(".prisma/client").$Enums.CollaborationStatus;
        createdAt: Date;
        updatedAt: Date;
        brandId: string;
        creatorId: string;
        currency: string;
        deliverables: string[];
        campaignId: string;
        agreedRate: number;
        startDate: Date;
        endDate: Date | null;
        notes: string | null;
    })[]>;
    findOne(id: string, userId: string): Promise<{
        brand: {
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
        };
        contentItems: {
            id: string;
            status: string;
            createdAt: Date;
            updatedAt: Date;
            platform: import(".prisma/client").$Enums.Platform;
            url: string | null;
            creatorId: string;
            type: import(".prisma/client").$Enums.ContentType;
            collaborationId: string | null;
            thumbnailUrl: string | null;
            caption: string | null;
        }[];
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
        campaign: {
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
        };
        conversation: {
            id: string;
        };
        payments: {
            id: string;
            status: import(".prisma/client").$Enums.PaymentStatus;
            createdAt: Date;
            updatedAt: Date;
            currency: string;
            collaborationId: string;
            stripePaymentId: string | null;
            amount: number;
            releasedAt: Date | null;
            refundedAt: Date | null;
        }[];
        milestones: {
            id: string;
            createdAt: Date;
            description: string | null;
            title: string;
            completedAt: Date | null;
            collaborationId: string;
            amount: number;
            dueDate: Date;
            isCompleted: boolean;
        }[];
    } & {
        id: string;
        status: import(".prisma/client").$Enums.CollaborationStatus;
        createdAt: Date;
        updatedAt: Date;
        brandId: string;
        creatorId: string;
        currency: string;
        deliverables: string[];
        campaignId: string;
        agreedRate: number;
        startDate: Date;
        endDate: Date | null;
        notes: string | null;
    }>;
    updateStatus(id: string, userId: string, status: CollaborationStatus): Promise<{
        id: string;
        status: import(".prisma/client").$Enums.CollaborationStatus;
        createdAt: Date;
        updatedAt: Date;
        brandId: string;
        creatorId: string;
        currency: string;
        deliverables: string[];
        campaignId: string;
        agreedRate: number;
        startDate: Date;
        endDate: Date | null;
        notes: string | null;
    }>;
    createMilestone(collaborationId: string, userId: string, dto: CreateMilestoneDto): Promise<{
        id: string;
        createdAt: Date;
        description: string | null;
        title: string;
        completedAt: Date | null;
        collaborationId: string;
        amount: number;
        dueDate: Date;
        isCompleted: boolean;
    }>;
    completeMilestone(collaborationId: string, milestoneId: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        description: string | null;
        title: string;
        completedAt: Date | null;
        collaborationId: string;
        amount: number;
        dueDate: Date;
        isCompleted: boolean;
    }>;
    submitContent(collaborationId: string, userId: string, dto: SubmitContentDto): Promise<{
        id: string;
        status: string;
        createdAt: Date;
        updatedAt: Date;
        platform: import(".prisma/client").$Enums.Platform;
        url: string | null;
        creatorId: string;
        type: import(".prisma/client").$Enums.ContentType;
        collaborationId: string | null;
        thumbnailUrl: string | null;
        caption: string | null;
    }>;
    private assertParticipant;
}
