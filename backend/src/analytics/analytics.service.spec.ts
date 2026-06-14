import { Test, TestingModule } from '@nestjs/testing';
import { AnalyticsService } from './analytics.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';

const mockPrisma = {
  brandProfile: { findUnique: jest.fn() },
  creatorProfile: {
    findUnique: jest.fn(),
    groupBy: jest.fn(),
  },
  campaign: { findMany: jest.fn() },
  collaboration: { findMany: jest.fn() },
  escrowPayment: {
    findMany: jest.fn(),
    aggregate: jest.fn(),
  },
  user: { count: jest.fn() },
  report: { count: jest.fn() },
  $queryRaw: jest.fn(),
};

describe('AnalyticsService', () => {
  let service: AnalyticsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnalyticsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<AnalyticsService>(AnalyticsService);
    jest.clearAllMocks();
  });

  // ── getBrandAnalytics() ───────────────────────────────────────────────

  describe('getBrandAnalytics()', () => {
    const userId = 'user-brand-1';

    const brandWithMetrics = {
      id: 'brand-1',
      userId,
      metrics: {
        totalCampaigns: 5,
        totalSpend: 10000,
        totalReach: 50000,
        avgEngagement: 3.5,
        completedCollabs: 3,
      },
    };

    it('returns analytics structure with stats, campaigns, spendSeries, nicheBreakdown', async () => {
      mockPrisma.brandProfile.findUnique.mockResolvedValue(brandWithMetrics);
      mockPrisma.$queryRaw.mockResolvedValue([]);
      mockPrisma.campaign.findMany.mockResolvedValue([
        {
          id: 'c-1',
          title: 'Campaign 1',
          status: 'PUBLISHED',
          budgetMin: 500,
          budgetMax: 1000,
          createdAt: new Date(),
          _count: { applications: 10, collaborations: 2 },
        },
      ]);
      mockPrisma.escrowPayment.findMany.mockResolvedValue([
        { id: 'p-1', amount: 500, createdAt: new Date() },
      ]);
      mockPrisma.creatorProfile.groupBy.mockResolvedValue([
        { niche: 'Fashion', _count: { niche: 2 } },
      ]);

      const result = await service.getBrandAnalytics(userId);

      // Top-level shape
      expect(result).toHaveProperty('stats');
      expect(result).toHaveProperty('campaigns');
      expect(result).toHaveProperty('spendSeries');
      expect(result).toHaveProperty('nicheBreakdown');

      // Stats values come from metrics
      expect(result.stats.totalCampaigns).toBe(5);
      expect(result.stats.totalSpend).toBe(10000);
      expect(result.stats.totalReach).toBe(50000);
      expect(result.stats.avgEngagement).toBe(3.5);
      expect(result.stats.completedCollabs).toBe(3);

      // Campaigns array
      expect(Array.isArray(result.campaigns)).toBe(true);
      expect(result.campaigns[0]).toMatchObject({
        id: 'c-1',
        title: 'Campaign 1',
        applications: 10,
        collaborations: 2,
      });

      // Spend series
      expect(Array.isArray(result.spendSeries)).toBe(true);
      expect(result.spendSeries[0]).toMatchObject({ amount: 500 });

      // Niche breakdown
      expect(Array.isArray(result.nicheBreakdown)).toBe(true);
      expect(result.nicheBreakdown[0]).toMatchObject({ niche: 'Fashion', count: 2 });
    });

    it('returns zeros in stats when brand has no metrics', async () => {
      mockPrisma.brandProfile.findUnique.mockResolvedValue({ id: 'brand-1', userId, metrics: null });
      mockPrisma.$queryRaw.mockResolvedValue([]);
      mockPrisma.campaign.findMany.mockResolvedValue([]);
      mockPrisma.escrowPayment.findMany.mockResolvedValue([]);
      mockPrisma.creatorProfile.groupBy.mockResolvedValue([]);

      const result = await service.getBrandAnalytics(userId);

      expect(result.stats.totalCampaigns).toBe(0);
      expect(result.stats.totalSpend).toBe(0);
      expect(result.stats.completedCollabs).toBe(0);
    });

    it('throws NotFoundException when brand profile does not exist', async () => {
      mockPrisma.brandProfile.findUnique.mockResolvedValue(null);

      await expect(service.getBrandAnalytics(userId)).rejects.toThrow(NotFoundException);
    });
  });

  // ── getCreatorAnalytics() ─────────────────────────────────────────────

  describe('getCreatorAnalytics()', () => {
    const userId = 'user-creator-1';

    const creatorWithMetrics = {
      id: 'creator-1',
      userId,
      rating: 4.8,
      metrics: {
        totalFollowers: 100000,
        avgEngagementRate: 5.2,
        totalCollaborations: 10,
        completedCollabs: 7,
        authenticityScore: 88,
      },
      platforms: [
        { platform: 'INSTAGRAM', followerCount: 80000, engagementRate: 5.5 },
        { platform: 'YOUTUBE', followerCount: 20000, engagementRate: 4.0 },
      ],
    };

    it('returns analytics structure with stats, platforms, recentCollaborations, earningsSeries', async () => {
      mockPrisma.creatorProfile.findUnique.mockResolvedValue(creatorWithMetrics);
      mockPrisma.collaboration.findMany.mockResolvedValue([
        {
          id: 'collab-1',
          status: 'COMPLETED',
          agreedRate: 800,
          createdAt: new Date(),
          campaign: { title: 'Summer Campaign' },
          payments: [{ status: 'RELEASED', amount: 800 }],
        },
      ]);
      mockPrisma.escrowPayment.findMany.mockResolvedValue([
        { id: 'pay-1', amount: 800, releasedAt: new Date() },
      ]);

      const result = await service.getCreatorAnalytics(userId);

      // Top-level shape
      expect(result).toHaveProperty('stats');
      expect(result).toHaveProperty('platforms');
      expect(result).toHaveProperty('recentCollaborations');
      expect(result).toHaveProperty('earningsSeries');

      // Stats
      expect(result.stats.totalFollowers).toBe(100000);
      expect(result.stats.avgEngagementRate).toBe(5.2);
      expect(result.stats.totalCollaborations).toBe(10);
      expect(result.stats.completedCollabs).toBe(7);
      expect(result.stats.authenticityScore).toBe(88);
      expect(result.stats.rating).toBe(4.8);
      expect(result.stats.totalEarnings).toBe(800); // sum of released payments

      // Platforms array
      expect(Array.isArray(result.platforms)).toBe(true);
      expect(result.platforms).toHaveLength(2);
      expect(result.platforms[0]).toMatchObject({ platform: 'INSTAGRAM', followerCount: 80000 });

      // Recent collaborations
      expect(Array.isArray(result.recentCollaborations)).toBe(true);
      expect(result.recentCollaborations[0]).toMatchObject({
        id: 'collab-1',
        campaignTitle: 'Summer Campaign',
        earnings: 800,
      });

      // Earnings series
      expect(Array.isArray(result.earningsSeries)).toBe(true);
      expect(result.earningsSeries[0]).toMatchObject({ amount: 800 });
    });

    it('returns zero totalEarnings when there are no released payments', async () => {
      mockPrisma.creatorProfile.findUnique.mockResolvedValue(creatorWithMetrics);
      mockPrisma.collaboration.findMany.mockResolvedValue([]);
      mockPrisma.escrowPayment.findMany.mockResolvedValue([]);

      const result = await service.getCreatorAnalytics(userId);

      expect(result.stats.totalEarnings).toBe(0);
    });

    it('returns zeros in stats when creator has no metrics', async () => {
      mockPrisma.creatorProfile.findUnique.mockResolvedValue({
        ...creatorWithMetrics,
        metrics: null,
      });
      mockPrisma.collaboration.findMany.mockResolvedValue([]);
      mockPrisma.escrowPayment.findMany.mockResolvedValue([]);

      const result = await service.getCreatorAnalytics(userId);

      expect(result.stats.totalFollowers).toBe(0);
      expect(result.stats.avgEngagementRate).toBe(0);
      expect(result.stats.authenticityScore).toBe(0);
    });

    it('throws NotFoundException when creator profile does not exist', async () => {
      mockPrisma.creatorProfile.findUnique.mockResolvedValue(null);

      await expect(service.getCreatorAnalytics(userId)).rejects.toThrow(NotFoundException);
    });
  });
});
