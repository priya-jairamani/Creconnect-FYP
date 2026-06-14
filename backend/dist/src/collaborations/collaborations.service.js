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
exports.CollaborationsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
let CollaborationsService = class CollaborationsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(userId) {
        const [creatorProfile, brandProfile] = await Promise.all([
            this.prisma.creatorProfile.findUnique({ where: { userId } }),
            this.prisma.brandProfile.findUnique({ where: { userId } }),
        ]);
        const orConditions = [];
        if (creatorProfile)
            orConditions.push({ creatorId: creatorProfile.id });
        if (brandProfile)
            orConditions.push({ brandId: brandProfile.id });
        if (orConditions.length === 0) {
            throw new common_1.NotFoundException('No profile found for this user');
        }
        return this.prisma.collaboration.findMany({
            where: { OR: orConditions },
            include: {
                campaign: {
                    select: {
                        id: true,
                        title: true,
                        niche: true,
                        contentType: true,
                        deadline: true,
                        status: true,
                    },
                },
                creator: {
                    select: {
                        id: true,
                        displayName: true,
                        username: true,
                        avatarUrl: true,
                        niche: true,
                    },
                },
                brand: {
                    select: {
                        id: true,
                        companyName: true,
                        logoUrl: true,
                        industry: true,
                    },
                },
                milestones: {
                    orderBy: { dueDate: 'asc' },
                },
                _count: {
                    select: { payments: true, contentItems: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findOne(id, userId) {
        const collaboration = await this.prisma.collaboration.findUnique({
            where: { id },
            include: {
                campaign: true,
                creator: {
                    include: {
                        platforms: true,
                        metrics: true,
                    },
                },
                brand: true,
                milestones: { orderBy: { dueDate: 'asc' } },
                payments: { orderBy: { createdAt: 'desc' } },
                contentItems: { orderBy: { createdAt: 'desc' } },
                conversation: {
                    select: { id: true },
                },
            },
        });
        if (!collaboration)
            throw new common_1.NotFoundException('Collaboration not found');
        await this.assertParticipant(collaboration, userId);
        return collaboration;
    }
    async updateStatus(id, userId, status) {
        const collaboration = await this.prisma.collaboration.findUnique({
            where: { id },
            include: {
                creator: { select: { userId: true } },
                brand: { select: { userId: true } },
            },
        });
        if (!collaboration)
            throw new common_1.NotFoundException('Collaboration not found');
        const isCreator = collaboration.creator.userId === userId;
        const isBrand = collaboration.brand.userId === userId;
        if (!isCreator && !isBrand) {
            throw new common_1.ForbiddenException('You are not a participant of this collaboration');
        }
        if (isCreator) {
            if (status !== client_1.CollaborationStatus.COMPLETED &&
                status !== client_1.CollaborationStatus.CANCELLED) {
                throw new common_1.ForbiddenException('Creators can only mark collaborations as completed or cancelled');
            }
        }
        if (isBrand && !isCreator) {
            if (status !== client_1.CollaborationStatus.CANCELLED) {
                throw new common_1.ForbiddenException('Brands can only cancel collaborations');
            }
        }
        if (collaboration.status === client_1.CollaborationStatus.COMPLETED) {
            throw new common_1.BadRequestException('Collaboration is already completed');
        }
        if (collaboration.status === client_1.CollaborationStatus.CANCELLED) {
            throw new common_1.BadRequestException('Collaboration is already cancelled');
        }
        const data = { status };
        if (status === client_1.CollaborationStatus.COMPLETED) {
            data.endDate = new Date();
        }
        return this.prisma.collaboration.update({ where: { id }, data });
    }
    async createMilestone(collaborationId, userId, dto) {
        const collaboration = await this.prisma.collaboration.findUnique({
            where: { id: collaborationId },
            include: { brand: { select: { userId: true } } },
        });
        if (!collaboration)
            throw new common_1.NotFoundException('Collaboration not found');
        if (collaboration.brand.userId !== userId) {
            throw new common_1.ForbiddenException('Only the brand can create milestones');
        }
        if (collaboration.status !== client_1.CollaborationStatus.ACTIVE) {
            throw new common_1.BadRequestException('Can only add milestones to active collaborations');
        }
        return this.prisma.milestone.create({
            data: {
                collaborationId,
                title: dto.title,
                description: dto.description,
                dueDate: new Date(dto.dueDate),
                amount: dto.amount,
            },
        });
    }
    async completeMilestone(collaborationId, milestoneId, userId) {
        const milestone = await this.prisma.milestone.findUnique({
            where: { id: milestoneId },
            include: {
                collaboration: {
                    include: {
                        creator: { select: { userId: true } },
                        brand: { select: { userId: true } },
                    },
                },
            },
        });
        if (!milestone)
            throw new common_1.NotFoundException('Milestone not found');
        if (milestone.collaborationId !== collaborationId) {
            throw new common_1.BadRequestException('Milestone does not belong to this collaboration');
        }
        const { collaboration } = milestone;
        const isCreator = collaboration.creator.userId === userId;
        const isBrand = collaboration.brand.userId === userId;
        if (!isCreator && !isBrand) {
            throw new common_1.ForbiddenException('You are not a participant of this collaboration');
        }
        if (milestone.isCompleted) {
            throw new common_1.BadRequestException('Milestone is already completed');
        }
        return this.prisma.milestone.update({
            where: { id: milestoneId },
            data: {
                isCompleted: true,
                completedAt: new Date(),
            },
        });
    }
    async submitContent(collaborationId, userId, dto) {
        const collaboration = await this.prisma.collaboration.findUnique({
            where: { id: collaborationId },
            include: { creator: { select: { userId: true, id: true } } },
        });
        if (!collaboration)
            throw new common_1.NotFoundException('Collaboration not found');
        if (collaboration.creator.userId !== userId) {
            throw new common_1.ForbiddenException('Only the creator can submit content');
        }
        if (collaboration.status !== client_1.CollaborationStatus.ACTIVE) {
            throw new common_1.BadRequestException('Can only submit content for active collaborations');
        }
        return this.prisma.contentItem.create({
            data: {
                collaborationId,
                creatorId: collaboration.creator.id,
                url: dto.url,
                type: dto.type,
                platform: dto.platform,
                caption: dto.caption,
                status: 'pending',
            },
        });
    }
    async assertParticipant(collaboration, userId) {
        const isCreator = collaboration.creator.userId === userId;
        const isBrand = collaboration.brand.userId === userId;
        if (!isCreator && !isBrand) {
            const user = await this.prisma.user.findUnique({
                where: { id: userId },
                select: { role: true },
            });
            if (user?.role !== client_1.Role.ADMIN) {
                throw new common_1.ForbiddenException('You are not a participant of this collaboration');
            }
        }
    }
};
exports.CollaborationsService = CollaborationsService;
exports.CollaborationsService = CollaborationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CollaborationsService);
//# sourceMappingURL=collaborations.service.js.map