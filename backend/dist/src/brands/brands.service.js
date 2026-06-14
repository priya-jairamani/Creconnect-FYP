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
exports.BrandsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const pagination_dto_1 = require("../common/dto/pagination.dto");
let BrandsService = class BrandsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getProfile(userId) {
        const profile = await this.prisma.brandProfile.findUnique({
            where: { userId },
            include: { metrics: true, user: { select: { email: true, status: true } } },
        });
        if (!profile)
            throw new common_1.NotFoundException('Brand profile not found');
        return profile;
    }
    async updateProfile(userId, dto) {
        const profile = await this.prisma.brandProfile.findUnique({ where: { userId } });
        if (!profile)
            throw new common_1.NotFoundException('Brand profile not found');
        return this.prisma.brandProfile.update({ where: { userId }, data: dto });
    }
    async getStats(userId) {
        const profile = await this.prisma.brandProfile.findUnique({
            where: { userId },
            include: { metrics: true },
        });
        if (!profile)
            throw new common_1.NotFoundException('Brand profile not found');
        const [pendingOffers, activeCollabs, messagesWaiting] = await Promise.all([
            this.prisma.campaignApplication.count({ where: { campaign: { brandId: profile.id }, status: 'PENDING' } }),
            this.prisma.collaboration.count({ where: { brandId: profile.id, status: 'ACTIVE' } }),
            this.prisma.message.count({
                where: {
                    conversation: { members: { some: { userId } } },
                    senderId: { not: userId },
                    isRead: false,
                },
            }),
        ]);
        return {
            totalCampaigns: profile.metrics?.totalCampaigns ?? 0,
            activeCollaborations: activeCollabs,
            pendingOffers,
            messagesWaiting,
            totalSpend: profile.metrics?.totalSpend ?? 0,
            totalReach: profile.metrics?.totalReach ?? 0,
            avgEngagement: profile.metrics?.avgEngagement ?? 0,
        };
    }
    async getCampaigns(userId, pagination) {
        const profile = await this.prisma.brandProfile.findUnique({ where: { userId } });
        if (!profile)
            throw new common_1.NotFoundException('Brand profile not found');
        const { page = 1, limit = 20 } = pagination;
        const skip = (page - 1) * limit;
        const [data, total] = await Promise.all([
            this.prisma.campaign.findMany({
                where: { brandId: profile.id },
                include: { _count: { select: { applications: true, collaborations: true } } },
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.campaign.count({ where: { brandId: profile.id } }),
        ]);
        return (0, pagination_dto_1.paginate)(data, total, page, limit);
    }
    async listForCreators(pagination) {
        const { page = 1, limit = 20 } = pagination;
        const skip = (page - 1) * limit;
        const [data, total] = await Promise.all([
            this.prisma.brandProfile.findMany({
                where: { user: { status: 'APPROVED' }, isVerified: true },
                include: { metrics: true },
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.brandProfile.count({ where: { user: { status: 'APPROVED' }, isVerified: true } }),
        ]);
        return (0, pagination_dto_1.paginate)(data, total, page, limit);
    }
};
exports.BrandsService = BrandsService;
exports.BrandsService = BrandsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], BrandsService);
//# sourceMappingURL=brands.service.js.map