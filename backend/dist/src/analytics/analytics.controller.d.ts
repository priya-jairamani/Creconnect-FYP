import { AnalyticsService } from './analytics.service';
export declare class AnalyticsController {
    private service;
    constructor(service: AnalyticsService);
    getBrandAnalytics(userId: string): Promise<{
        stats: {
            totalCampaigns: number;
            totalSpend: number;
            totalReach: number;
            avgEngagement: number;
            completedCollabs: number;
        };
        campaigns: {
            id: string;
            title: string;
            status: import(".prisma/client").$Enums.CampaignStatus;
            applications: number;
            collaborations: number;
            budgetMin: number;
            budgetMax: number;
            createdAt: Date;
        }[];
        spendSeries: {
            date: Date;
            amount: number;
        }[];
        nicheBreakdown: {
            niche: string;
            count: number;
        }[];
    }>;
    getCreatorAnalytics(userId: string): Promise<{
        stats: {
            totalFollowers: number;
            avgEngagementRate: number;
            totalCollaborations: number;
            completedCollabs: number;
            totalEarnings: number;
            authenticityScore: number;
            rating: number;
        };
        platforms: {
            platform: import(".prisma/client").$Enums.Platform;
            followerCount: number;
            engagementRate: number;
        }[];
        recentCollaborations: {
            id: string;
            campaignTitle: string;
            status: import(".prisma/client").$Enums.CollaborationStatus;
            agreedRate: number;
            earnings: number;
            createdAt: Date;
        }[];
        earningsSeries: {
            date: Date;
            amount: number;
        }[];
    }>;
    getAdminAnalytics(): Promise<{
        overview: {
            totalUsers: number;
            totalCreators: number;
            totalBrands: number;
            totalCampaigns: number;
            totalCollaborations: number;
            activeCollaborations: number;
            pendingUsers: number;
            reportedUsers: number;
            totalRevenue: number;
        };
        monthlyGrowth: unknown;
    }>;
}
