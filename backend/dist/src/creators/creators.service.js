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
exports.CreatorsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const pagination_dto_1 = require("../common/dto/pagination.dto");
let CreatorsService = class CreatorsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getProfile(userId) {
        const profile = await this.prisma.creatorProfile.findUnique({
            where: { userId },
            include: { platforms: true, metrics: true, user: { select: { email: true, status: true } } },
        });
        if (!profile)
            throw new common_1.NotFoundException('Creator profile not found');
        return profile;
    }
    async getPublicProfile(username) {
        const profile = await this.prisma.creatorProfile.findUnique({
            where: { username },
            include: {
                platforms: true,
                metrics: true,
                collaborations: {
                    where: { status: 'COMPLETED' },
                    include: { campaign: { select: { title: true } }, brand: { select: { companyName: true, logoUrl: true } } },
                    take: 5,
                    orderBy: { createdAt: 'desc' },
                },
            },
        });
        if (!profile)
            throw new common_1.NotFoundException('Creator not found');
        return profile;
    }
    async updateProfile(userId, dto) {
        const profile = await this.prisma.creatorProfile.findUnique({ where: { userId } });
        if (!profile)
            throw new common_1.NotFoundException('Creator profile not found');
        return this.prisma.creatorProfile.update({ where: { userId }, data: dto });
    }
    async addPlatform(userId, dto) {
        const profile = await this.prisma.creatorProfile.findUnique({ where: { userId } });
        if (!profile)
            throw new common_1.NotFoundException('Creator profile not found');
        return this.prisma.socialPlatform.upsert({
            where: { creatorId_platform: { creatorId: profile.id, platform: dto.platform } },
            create: { creatorId: profile.id, ...dto },
            update: { ...dto },
        });
    }
    async removePlatform(userId, platformId) {
        const profile = await this.prisma.creatorProfile.findUnique({ where: { userId } });
        if (!profile)
            throw new common_1.NotFoundException('Creator profile not found');
        const platform = await this.prisma.socialPlatform.findUnique({ where: { id: platformId } });
        if (!platform || platform.creatorId !== profile.id)
            throw new common_1.ForbiddenException();
        return this.prisma.socialPlatform.delete({ where: { id: platformId } });
    }
    async getCollaborations(userId, pagination) {
        const profile = await this.prisma.creatorProfile.findUnique({ where: { userId } });
        if (!profile)
            throw new common_1.NotFoundException('Creator profile not found');
        const { page = 1, limit = 20 } = pagination;
        const skip = (page - 1) * limit;
        const [data, total] = await Promise.all([
            this.prisma.collaboration.findMany({
                where: { creatorId: profile.id },
                include: {
                    campaign: { select: { title: true, contentType: true } },
                    brand: { select: { companyName: true, logoUrl: true, industry: true } },
                    payments: true,
                },
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.collaboration.count({ where: { creatorId: profile.id } }),
        ]);
        return (0, pagination_dto_1.paginate)(data, total, page, limit);
    }
    async getOffers(userId) {
        const profile = await this.prisma.creatorProfile.findUnique({ where: { userId } });
        if (!profile)
            throw new common_1.NotFoundException('Creator profile not found');
        return this.prisma.campaignApplication.findMany({
            where: { creatorId: profile.id },
            include: {
                campaign: {
                    select: { id: true, title: true, budgetMin: true, budgetMax: true, currency: true, deadline: true, brand: { select: { companyName: true, logoUrl: true } } },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async getStats(userId) {
        const profile = await this.prisma.creatorProfile.findUnique({
            where: { userId },
            include: { metrics: true, platforms: true },
        });
        if (!profile)
            throw new common_1.NotFoundException('Creator profile not found');
        const pendingOffers = await this.prisma.campaignApplication.count({
            where: { creatorId: profile.id, status: 'PENDING' },
        });
        const activeCollabs = await this.prisma.collaboration.count({
            where: { creatorId: profile.id, status: 'ACTIVE' },
        });
        return {
            followers: profile.metrics?.totalFollowers ?? 0,
            engagementRate: profile.metrics?.avgEngagementRate ?? 0,
            activeCampaigns: activeCollabs,
            pendingOffers,
            totalEarnings: profile.metrics?.totalEarnings ?? 0,
            authenticityScore: profile.metrics?.authenticityScore ?? 0,
            rating: profile.rating,
        };
    }
};
exports.CreatorsService = CreatorsService;
exports.CreatorsService = CreatorsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CreatorsService);
//# sourceMappingURL=creators.service.js.map