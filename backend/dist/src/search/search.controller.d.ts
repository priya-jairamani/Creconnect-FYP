import { SearchService } from './search.service';
import { PaginationDto } from '../common/dto/pagination.dto';
export declare class SearchController {
    private service;
    constructor(service: SearchService);
    searchCreators(query: any): Promise<import("../common/dto/pagination.dto").PaginatedResult<{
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
    }>>;
    searchBrands(query: any): Promise<import("../common/dto/pagination.dto").PaginatedResult<{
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
    searchCampaigns(query: any, pagination: PaginationDto): Promise<import("../common/dto/pagination.dto").PaginatedResult<{
        brand: {
            companyName: string;
            logoUrl: string;
            isVerified: boolean;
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
}
