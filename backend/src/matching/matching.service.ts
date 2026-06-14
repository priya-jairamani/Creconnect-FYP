import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface MatchResult {
  creatorId: string;
  creator: any;
  matchScore: number;
  authenticityScore: number;
  confidence: number;
  whyMatched: string[];
}

@Injectable()
export class MatchingService {
  constructor(private prisma: PrismaService) {}

  async getMatchesForCampaign(campaignId: string, limit = 10): Promise<MatchResult[]> {
    const campaign = await this.prisma.campaign.findUnique({
      where: { id: campaignId },
      include: { brand: { include: { metrics: true } } },
    });
    if (!campaign) return [];

    // Fetch candidates
    const creators = await this.prisma.creatorProfile.findMany({
      where: { user: { status: 'APPROVED' } },
      include: { platforms: true, metrics: true },
    });

    // Score each creator
    const scored = creators.map((creator) => this.scoreCreator(creator, campaign));
    scored.sort((a, b) => b.matchScore - a.matchScore);
    const top = scored.slice(0, limit);

    // Persist scores
    await Promise.all(top.map((r) =>
      this.prisma.matchScore.upsert({
        where: { creatorId_campaignId: { creatorId: r.creatorId, campaignId } },
        create: { creatorId: r.creatorId, campaignId, score: r.matchScore, confidence: r.confidence, reasons: r.whyMatched },
        update: { score: r.matchScore, confidence: r.confidence, reasons: r.whyMatched },
      })
    ));

    return top;
  }

  async getRecommendedCreatorsForBrand(userId: string, limit = 6): Promise<any[]> {
    const brand = await this.prisma.brandProfile.findUnique({ where: { userId }, include: { campaigns: { where: { status: 'PUBLISHED' }, take: 1 } } });
    if (!brand) return [];

    if (brand.campaigns.length === 0) {
      // No published campaigns — return top-rated creators in brand's general area
      return this.prisma.creatorProfile.findMany({
        where: { user: { status: 'APPROVED' } },
        include: { platforms: true, metrics: true },
        orderBy: { rating: 'desc' },
        take: limit,
      });
    }

    return this.getMatchesForCampaign(brand.campaigns[0].id, limit);
  }

  private scoreCreator(creator: any, campaign: any): MatchResult {
    let score = 0;
    const reasons: string[] = [];

    // Niche similarity (30 points)
    if (creator.niche?.toLowerCase().includes(campaign.niche?.toLowerCase())) {
      score += 30;
      reasons.push(`Niche match: ${creator.niche}`);
    } else if (campaign.niche?.toLowerCase().includes(creator.niche?.toLowerCase())) {
      score += 20;
      reasons.push(`Partial niche alignment with ${campaign.niche}`);
    }

    // Engagement rate (25 points)
    const engRate = creator.metrics?.avgEngagementRate || 0;
    if (engRate >= 8) { score += 25; reasons.push('Exceptional engagement rate (8%+)'); }
    else if (engRate >= 5) { score += 18; reasons.push(`Strong engagement rate (${engRate.toFixed(1)}%)`); }
    else if (engRate >= 3) { score += 10; reasons.push(`Average engagement rate (${engRate.toFixed(1)}%)`); }

    // Budget compatibility (20 points)
    const totalFollowers = creator.metrics?.totalFollowers || 0;
    const estimatedRate = totalFollowers * 0.01; // rough CPM estimate in PKR
    if (estimatedRate <= campaign.budgetMax && estimatedRate >= campaign.budgetMin * 0.5) {
      score += 20;
      reasons.push('Estimated rate fits campaign budget');
    } else if (estimatedRate <= campaign.budgetMax) {
      score += 12;
      reasons.push('Rate within budget range');
    }

    // Platform alignment (15 points)
    const creatorPlatforms = creator.platforms?.map((p: any) => p.platform) || [];
    const overlap = campaign.platforms?.filter((p: string) => creatorPlatforms.includes(p)) || [];
    if (overlap.length > 0) {
      score += Math.min(15, overlap.length * 7);
      reasons.push(`Active on ${overlap.join(', ')}`);
    }

    // Rating / history (10 points)
    if (creator.rating >= 4.5) { score += 10; reasons.push(`Excellent creator rating (${creator.rating}★)`); }
    else if (creator.rating >= 4.0) { score += 6; reasons.push(`Good creator rating (${creator.rating}★)`); }

    // Authenticity (computed from metrics)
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

  private estimateAuthenticity(creator: any): number {
    const followers = creator.metrics?.totalFollowers || 0;
    const engagement = creator.metrics?.avgEngagementRate || 0;
    const completedCollabs = creator.metrics?.completedCollabs || 0;
    const totalCollabs = creator.metrics?.totalCollaborations || 1;

    // Authentic indicators: high engagement relative to followers + good completion rate
    const engagementScore = Math.min(40, engagement * 5);
    const completionScore = (completedCollabs / totalCollabs) * 30;
    const ratingScore = (creator.rating / 5) * 30;

    return Math.round(engagementScore + completionScore + ratingScore);
  }
}
