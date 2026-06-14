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
exports.CampaignsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const notifications_service_1 = require("../notifications/notifications.service");
const pagination_dto_1 = require("../common/dto/pagination.dto");
const client_1 = require("@prisma/client");
let CampaignsService = class CampaignsService {
    constructor(prisma, notifications) {
        this.prisma = prisma;
        this.notifications = notifications;
    }
    async create(userId, dto) {
        const brand = await this.prisma.brandProfile.findUnique({ where: { userId } });
        if (!brand)
            throw new common_1.NotFoundException('Brand profile not found');
        const campaign = await this.prisma.campaign.create({
            data: { brandId: brand.id, ...dto, deadline: new Date(dto.deadline) },
        });
        await this.prisma.brandMetrics.update({
            where: { brandId: brand.id },
            data: { totalCampaigns: { increment: 1 } },
        }).catch(() => { });
        return campaign;
    }
    async findAll(pagination, filters) {
        const { page = 1, limit = 20 } = pagination;
        const skip = (page - 1) * limit;
        const where = { status: client_1.CampaignStatus.PUBLISHED };
        if (filters?.niche)
            where.niche = filters.niche;
        if (filters?.platform)
            where.platforms = { has: filters.platform };
        const [data, total] = await Promise.all([
            this.prisma.campaign.findMany({
                where,
                include: { brand: { select: { companyName: true, logoUrl: true, isVerified: true } }, _count: { select: { applications: true } } },
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.campaign.count({ where }),
        ]);
        return (0, pagination_dto_1.paginate)(data, total, page, limit);
    }
    async findOne(id) {
        const campaign = await this.prisma.campaign.findUnique({
            where: { id },
            include: {
                brand: { select: { companyName: true, logoUrl: true, isVerified: true, industry: true } },
                _count: { select: { applications: true, collaborations: true } },
            },
        });
        if (!campaign)
            throw new common_1.NotFoundException('Campaign not found');
        return campaign;
    }
    async update(userId, campaignId, dto) {
        const brand = await this.prisma.brandProfile.findUnique({ where: { userId } });
        const campaign = await this.prisma.campaign.findUnique({ where: { id: campaignId } });
        if (!campaign)
            throw new common_1.NotFoundException('Campaign not found');
        if (campaign.brandId !== brand?.id)
            throw new common_1.ForbiddenException('Not your campaign');
        const data = { ...dto };
        if (dto.deadline)
            data.deadline = new Date(dto.deadline);
        if (dto.status === client_1.CampaignStatus.PUBLISHED && !campaign.publishedAt)
            data.publishedAt = new Date();
        if (dto.status === client_1.CampaignStatus.COMPLETED)
            data.completedAt = new Date();
        return this.prisma.campaign.update({ where: { id: campaignId }, data });
    }
    async delete(userId, campaignId) {
        const brand = await this.prisma.brandProfile.findUnique({ where: { userId } });
        const campaign = await this.prisma.campaign.findUnique({ where: { id: campaignId } });
        if (!campaign)
            throw new common_1.NotFoundException('Campaign not found');
        if (campaign.brandId !== brand?.id)
            throw new common_1.ForbiddenException('Not your campaign');
        if (campaign.status === client_1.CampaignStatus.COMPLETED)
            throw new common_1.BadRequestException('Cannot delete completed campaign');
        return this.prisma.campaign.delete({ where: { id: campaignId } });
    }
    async apply(userId, campaignId, dto) {
        const creator = await this.prisma.creatorProfile.findUnique({ where: { userId } });
        if (!creator)
            throw new common_1.NotFoundException('Creator profile not found');
        const campaign = await this.prisma.campaign.findUnique({ where: { id: campaignId }, include: { brand: true } });
        if (!campaign)
            throw new common_1.NotFoundException('Campaign not found');
        if (campaign.status !== client_1.CampaignStatus.PUBLISHED)
            throw new common_1.BadRequestException('Campaign is not accepting applications');
        const existing = await this.prisma.campaignApplication.findUnique({
            where: { campaignId_creatorId: { campaignId, creatorId: creator.id } },
        });
        if (existing)
            throw new common_1.ConflictException('Already applied to this campaign');
        const application = await this.prisma.campaignApplication.create({
            data: { campaignId, creatorId: creator.id, ...dto },
        });
        await this.notifications.create({
            userId: campaign.brand.userId,
            type: client_1.NotificationType.COLLAB_REQUEST,
            title: 'New Campaign Application',
            body: `${creator.displayName} applied to your campaign "${campaign.title}"`,
            metadata: { campaignId, creatorId: creator.id, applicationId: application.id },
        });
        return application;
    }
    async getApplications(userId, campaignId) {
        const brand = await this.prisma.brandProfile.findUnique({ where: { userId } });
        const campaign = await this.prisma.campaign.findUnique({ where: { id: campaignId } });
        if (!campaign)
            throw new common_1.NotFoundException('Campaign not found');
        if (campaign.brandId !== brand?.id)
            throw new common_1.ForbiddenException();
        return this.prisma.campaignApplication.findMany({
            where: { campaignId },
            include: {
                creator: { include: { platforms: true, metrics: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async respondApplication(userId, applicationId, action) {
        const brand = await this.prisma.brandProfile.findUnique({ where: { userId } });
        const application = await this.prisma.campaignApplication.findUnique({
            where: { id: applicationId },
            include: { campaign: true, creator: true },
        });
        if (!application)
            throw new common_1.NotFoundException('Application not found');
        if (application.campaign.brandId !== brand?.id)
            throw new common_1.ForbiddenException();
        const status = action === 'accept' ? 'ACCEPTED' : 'REJECTED';
        const updated = await this.prisma.campaignApplication.update({ where: { id: applicationId }, data: { status } });
        if (action === 'accept') {
            await this.prisma.collaboration.create({
                data: {
                    campaignId: application.campaignId,
                    creatorId: application.creatorId,
                    brandId: brand.id,
                    agreedRate: application.proposedRate || application.campaign.budgetMin,
                    currency: application.campaign.currency,
                    deliverables: application.campaign.deliverables,
                },
            });
        }
        const notifType = action === 'accept' ? client_1.NotificationType.COLLAB_ACCEPTED : client_1.NotificationType.COLLAB_REJECTED;
        const notifTitle = action === 'accept' ? 'Application Accepted!' : 'Application Rejected';
        const notifBody = action === 'accept'
            ? `Your application to "${application.campaign.title}" was accepted!`
            : `Your application to "${application.campaign.title}" was not selected this time.`;
        await this.notifications.create({
            userId: application.creator.userId,
            type: notifType,
            title: notifTitle,
            body: notifBody,
            metadata: { campaignId: application.campaignId, applicationId },
        });
        return updated;
    }
};
exports.CampaignsService = CampaignsService;
exports.CampaignsService = CampaignsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notifications_service_1.NotificationsService])
], CampaignsService);
//# sourceMappingURL=campaigns.service.js.map