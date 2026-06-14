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
exports.MatchingService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let MatchingService = class MatchingService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getMatchesForCampaign(campaignId, limit = 10) {
        const campaign = await this.prisma.campaign.findUnique({
            where: { id: campaignId },
            include: { brand: { include: { metrics: true } } },
        });
        if (!campaign)
            return [];
        const creators = await this.prisma.creatorProfile.findMany({
            where: { user: { status: 'APPROVED' } },
            include: { platforms: true, metrics: true },
        });
        const scored = creators.map((creator) => this.scoreCreator(creator, campaign));
        scored.sort((a, b) => b.matchScore - a.matchScore);
        const top = scored.slice(0, limit);
        await Promise.all(top.map((r) => this.prisma.matchScore.upsert({
            where: { creatorId_campaignId: { creatorId: r.creatorId, campaignId } },
            create: { creatorId: r.creatorId, campaignId, score: r.matchScore, confidence: r.confidence, reasons: r.whyMatched },
            update: { score: r.matchScore, confidence: r.confidence, reasons: r.whyMatched },
        })));
        return top;
    }
    async getRecommendedCreatorsForBrand(userId, limit = 6) {
        const brand = await this.prisma.brandProfile.findUnique({ where: { userId }, include: { campaigns: { where: { status: 'PUBLISHED' }, take: 1 } } });
        if (!brand)
            return [];
        if (brand.campaigns.length === 0) {
            return this.prisma.creatorProfile.findMany({
                where: { user: { status: 'APPROVED' } },
                include: { platforms: true, metrics: true },
                orderBy: { rating: 'desc' },
                take: limit,
            });
        }
        return this.getMatchesForCampaign(brand.campaigns[0].id, limit);
    }
    scoreCreator(creator, campaign) {
        let score = 0;
        const reasons = [];
        if (creator.niche?.toLowerCase().includes(campaign.niche?.toLowerCase())) {
            score += 30;
            reasons.push(`Niche match: ${creator.niche}`);
        }
        else if (campaign.niche?.toLowerCase().includes(creator.niche?.toLowerCase())) {
            score += 20;
            reasons.push(`Partial niche alignment with ${campaign.niche}`);
        }
        const engRate = creator.metrics?.avgEngagementRate || 0;
        if (engRate >= 8) {
            score += 25;
            reasons.push('Exceptional engagement rate (8%+)');
        }
        else if (engRate >= 5) {
            score += 18;
            reasons.push(`Strong engagement rate (${engRate.toFixed(1)}%)`);
        }
        else if (engRate >= 3) {
            score += 10;
            reasons.push(`Average engagement rate (${engRate.toFixed(1)}%)`);
        }
        const totalFollowers = creator.metrics?.totalFollowers || 0;
        const estimatedRate = totalFollowers * 0.01;
        if (estimatedRate <= campaign.budgetMax && estimatedRate >= campaign.budgetMin * 0.5) {
            score += 20;
            reasons.push('Estimated rate fits campaign budget');
        }
        else if (estimatedRate <= campaign.budgetMax) {
            score += 12;
            reasons.push('Rate within budget range');
        }
        const creatorPlatforms = creator.platforms?.map((p) => p.platform) || [];
        const overlap = campaign.platforms?.filter((p) => creatorPlatforms.includes(p)) || [];
        if (overlap.length > 0) {
            score += Math.min(15, overlap.length * 7);
            reasons.push(`Active on ${overlap.join(', ')}`);
        }
        if (creator.rating >= 4.5) {
            score += 10;
            reasons.push(`Excellent creator rating (${creator.rating}★)`);
        }
        else if (creator.rating >= 4.0) {
            score += 6;
            reasons.push(`Good creator rating (${creator.rating}★)`);
        }
        const authenticityScore = creator.metrics?.authenticityScore || this.estimateAuthenticity(creator);
        const confidence = Math.min(1, score / 100);
        return {
            creatorId: creator.id,
            creator,
            matchScore: Math.min(100, score),
            authenticityScore,
            confidence,
            whyMatched: reasons,
        };
    }
    estimateAuthenticity(creator) {
        const followers = creator.metrics?.totalFollowers || 0;
        const engagement = creator.metrics?.avgEngagementRate || 0;
        const completedCollabs = creator.metrics?.completedCollabs || 0;
        const totalCollabs = creator.metrics?.totalCollaborations || 1;
        const engagementScore = Math.min(40, engagement * 5);
        const completionScore = (completedCollabs / totalCollabs) * 30;
        const ratingScore = (creator.rating / 5) * 30;
        return Math.round(engagementScore + completionScore + ratingScore);
    }
};
exports.MatchingService = MatchingService;
exports.MatchingService = MatchingService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MatchingService);
//# sourceMappingURL=matching.service.js.map