import { PrismaService } from '../prisma/prisma.service';
export interface MatchResult {
    creatorId: string;
    creator: any;
    matchScore: number;
    authenticityScore: number;
    confidence: number;
    whyMatched: string[];
}
export declare class MatchingService {
    private prisma;
    constructor(prisma: PrismaService);
    getMatchesForCampaign(campaignId: string, limit?: number): Promise<MatchResult[]>;
    getRecommendedCreatorsForBrand(userId: string, limit?: number): Promise<any[]>;
    private scoreCreator;
    private estimateAuthenticity;
}
