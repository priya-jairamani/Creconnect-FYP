import { PrismaService } from '../prisma/prisma.service';
import { UpdateBrandProfileDto } from './dto/brand.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
export declare class BrandsService {
    private prisma;
    constructor(prisma: PrismaService);
    getProfile(userId: string): Promise<{
        user: {
            email: string;
            status: import(".prisma/client").$Enums.AccountStatus;
        };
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
    }>;
    updateProfile(userId: string, dto: UpdateBrandProfileDto): Promise<{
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
    }>;
    getStats(userId: string): Promise<{
        totalCampaigns: number;
        activeCollaborations: number;
        pendingOffers: number;
        messagesWaiting: number;
        totalSpend: number;
        totalReach: number;
        avgEngagement: number;
    }>;
    getCampaigns(userId: string, pagination: PaginationDto): Promise<import("../common/dto/pagination.dto").PaginatedResult<{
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
    }>>;
    listForCreators(pagination: PaginationDto): Promise<import("../common/dto/pagination.dto").PaginatedResult<{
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
    }>>;
}
