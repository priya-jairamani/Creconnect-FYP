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
exports.AnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let AnalyticsService = class AnalyticsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getBrandAnalytics(userId) {
        const brand = await this.prisma.brandProfile.findUnique({ where: { userId }, include: { metrics: true } });
        if (!brand)
            throw new common_1.NotFoundException('Brand profile not found');
        const now = new Date();
        const days7 = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const collabsPerDay = await this.prisma.$queryRaw `
      SELECT DATE(created_at) as day, COUNT(*) as count
      FROM "Collaboration"
      WHERE brand_id = ${brand.id} AND created_at >= ${days7}
      GROUP BY DATE(created_at)
      ORDER BY day ASC
    `.catch(() => []);
        const campaigns = await this.prisma.campaign.findMany({
            where: { brandId: brand.id },
            include: { _count: { select: { applications: true, collaborations: true } } },
            orderBy: { createdAt: 'desc' },
            take: 10,
        });
        const payments = await this.prisma.escrowPayment.findMany({
            where: { collaboration: { brandId: brand.id }, status: 'RELEASED' },
            orderBy: { createdAt: 'desc' },
        });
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
    async getCreatorAnalytics(userId) {
        const creator = await this.prisma.creatorProfile.findUnique({
            where: { userId },
            include: { metrics: true, platforms: true },
        });
        if (!creator)
            throw new common_1.NotFoundException('Creator profile not found');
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
        const months6 = new Date();
        months6.setMonth(months6.getMonth() - 6);
        const monthlyGrowth = await this.prisma.$queryRaw `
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
};
exports.AnalyticsService = AnalyticsService;
exports.AnalyticsService = AnalyticsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AnalyticsService);
//# sourceMappingURL=analytics.service.js.map