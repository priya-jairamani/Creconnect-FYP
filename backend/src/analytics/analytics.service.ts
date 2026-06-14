import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getBrandAnalytics(userId: string) {
    const brand = await this.prisma.brandProfile.findUnique({ where: { userId }, include: { metrics: true } });
    if (!brand) throw new NotFoundException('Brand profile not found');

    const now = new Date();
    const days7 = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Collaborations over last 7 days
    const collabsPerDay = await this.prisma.$queryRaw`
      SELECT DATE(created_at) as day, COUNT(*) as count
      FROM "Collaboration"
      WHERE brand_id = ${brand.id} AND created_at >= ${days7}
      GROUP BY DATE(created_at)
      ORDER BY day ASC
    `.catch(() => []);

    // Campaign performance
    const campaigns = await this.prisma.campaign.findMany({
      where: { brandId: brand.id },
      include: { _count: { select: { applications: true, collaborations: true } } },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    // Spend over time
    const payments = await this.prisma.escrowPayment.findMany({
      where: { collaboration: { brandId: brand.id }, status: 'RELEASED' },
      orderBy: { createdAt: 'desc' },
    });

    // Niche breakdown of collaborating creators
    const niches = await this.prisma.creatorProfile.groupBy({
      by: ['niche'],
      where: { collaborations: { some: { brandId: brand.id } } },
      _count: { niche: true },
      orderBy: { _count: { niche: 'desc' } },
      take: 5,
    });

    return {
      stats: {
        totalCampaigns: brand.metrics?.totalCampaigns ?? 0,
        totalSpend: brand.metrics?.totalSpend ?? 0,
        totalReach: brand.metrics?.totalReach ?? 0,
        avgEngagement: brand.metrics?.avgEngagement ?? 0,
        completedCollabs: brand.metrics?.completedCollabs ?? 0,
      },
      campaigns: campaigns.map((c) => ({
        id: c.id,
        title: c.title,
        status: c.status,
        applications: c._count.applications,
        collaborations: c._count.collaborations,
        budgetMin: c.budgetMin,
        budgetMax: c.budgetMax,
        createdAt: c.createdAt,
      })),
      spendSeries: payments.slice(0, 7).map((p) => ({
        date: p.createdAt,
        amount: p.amount,
      })),
      nicheBreakdown: niches.map((n) => ({
        niche: n.niche,
        count: n._count.niche,
      })),
    };
  }

  async getCreatorAnalytics(userId: string) {
    const creator = await this.prisma.creatorProfile.findUnique({
      where: { userId },
      include: { metrics: true, platforms: true },
    });
    if (!creator) throw new NotFoundException('Creator profile not found');

    const collabs = await this.prisma.collaboration.findMany({
      where: { creatorId: creator.id },
      include: { payments: true, campaign: { select: { title: true } } },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    const payments = await this.prisma.escrowPayment.findMany({
      where: { collaboration: { creatorId: creator.id }, status: 'RELEASED' },
      orderBy: { releasedAt: 'desc' },
    });

    const totalEarnings = payments.reduce((sum, p) => sum + p.amount, 0);

    return {
      stats: {
        totalFollowers: creator.metrics?.totalFollowers ?? 0,
        avgEngagementRate: creator.metrics?.avgEngagementRate ?? 0,
        totalCollaborations: creator.metrics?.totalCollaborations ?? 0,
        completedCollabs: creator.metrics?.completedCollabs ?? 0,
        totalEarnings,
        authenticityScore: creator.metrics?.authenticityScore ?? 0,
        rating: creator.rating,
      },
      platforms: creator.platforms.map((p) => ({
        platform: p.platform,
        followerCount: p.followerCount,
        engagementRate: p.engagementRate,
      })),
      recentCollaborations: collabs.map((c) => ({
        id: c.id,
        campaignTitle: c.campaign.title,
        status: c.status,
        agreedRate: c.agreedRate,
        earnings: c.payments.filter((p) => p.status === 'RELEASED').reduce((s, p) => s + p.amount, 0),
        createdAt: c.createdAt,
      })),
      earningsSeries: payments.slice(0, 7).map((p) => ({
        date: p.releasedAt,
        amount: p.amount,
      })),
    };
  }

  async getAdminAnalytics() {
    const [totalUsers, totalCreators, totalBrands, totalCampaigns, totalCollabs, totalRevenue] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { role: 'CREATOR' } }),
      this.prisma.user.count({ where: { role: 'BRAND' } }),
      this.prisma.campaign.count(),
      this.prisma.collaboration.count(),
      this.prisma.escrowPayment.aggregate({ where: { status: 'RELEASED' }, _sum: { amount: true } }),
    ]);

    const [pendingUsers, reportedUsers, activeCollabs] = await Promise.all([
      this.prisma.user.count({ where: { status: 'PENDING' } }),
      this.prisma.report.count({ where: { status: 'PENDING' } }),
      this.prisma.collaboration.count({ where: { status: 'ACTIVE' } }),
    ]);

    // Monthly growth last 6 months
    const months6 = new Date();
    months6.setMonth(months6.getMonth() - 6);

    const monthlyGrowth = await this.prisma.$queryRaw`
      SELECT
        TO_CHAR(created_at, 'Mon YYYY') as month,
        role,
        COUNT(*) as count
      FROM "User"
      WHERE created_at >= ${months6}
      GROUP BY TO_CHAR(created_at, 'Mon YYYY'), role
      ORDER BY MIN(created_at) ASC
    `.catch(() => []);

    return {
      overview: {
        totalUsers,
        totalCreators,
        totalBrands,
        totalCampaigns,
        totalCollaborations: totalCollabs,
        activeCollaborations: activeCollabs,
        pendingUsers,
        reportedUsers,
        totalRevenue: totalRevenue._sum.amount ?? 0,
      },
      monthlyGrowth,
    };
  }
}
