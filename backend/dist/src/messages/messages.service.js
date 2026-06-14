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
exports.MessagesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const pagination_dto_1 = require("../common/dto/pagination.dto");
let MessagesService = class MessagesService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getConversations(userId) {
        const memberships = await this.prisma.conversationMember.findMany({
            where: { userId },
            include: {
                conversation: {
                    include: {
                        members: {
                            include: {
                                user: {
                                    select: { id: true, creatorProfile: { select: { displayName: true, avatarUrl: true } }, brandProfile: { select: { companyName: true, logoUrl: true } } },
                                },
                            },
                        },
                        messages: { orderBy: { createdAt: 'desc' }, take: 1 },
                    },
                },
            },
            orderBy: { conversation: { updatedAt: 'desc' } },
        });
        return memberships.map((m) => ({
            conversationId: m.conversationId,
            lastReadAt: m.lastReadAt,
            conversation: m.conversation,
            otherMembers: m.conversation.members
                .filter((mem) => mem.userId !== userId)
                .map((mem) => ({
                userId: mem.userId,
                name: mem.user.creatorProfile?.displayName || mem.user.brandProfile?.companyName || 'Unknown',
                avatar: mem.user.creatorProfile?.avatarUrl || mem.user.brandProfile?.logoUrl,
            })),
            lastMessage: m.conversation.messages[0] || null,
        }));
    }
    async getMessages(userId, conversationId, pagination) {
        const member = await this.prisma.conversationMember.findUnique({
            where: { conversationId_userId: { conversationId, userId } },
        });
        if (!member)
            throw new common_1.ForbiddenException('Not a member of this conversation');
        const { page = 1, limit = 50 } = pagination;
        const skip = (page - 1) * limit;
        const [data, total] = await Promise.all([
            this.prisma.message.findMany({
                where: { conversationId },
                include: {
                    sender: {
                        select: {
                            id: true,
                            creatorProfile: { select: { displayName: true, avatarUrl: true } },
                            brandProfile: { select: { companyName: true, logoUrl: true } },
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.message.count({ where: { conversationId } }),
        ]);
        return (0, pagination_dto_1.paginate)(data.reverse(), total, page, limit);
    }
    async sendMessage(userId, conversationId, body, attachmentUrl) {
        const member = await this.prisma.conversationMember.findUnique({
            where: { conversationId_userId: { conversationId, userId } },
        });
        if (!member)
            throw new common_1.ForbiddenException('Not a member of this conversation');
        const message = await this.prisma.message.create({
            data: { conversationId, senderId: userId, body, attachmentUrl },
            include: {
                sender: {
                    select: {
                        id: true,
                        creatorProfile: { select: { displayName: true, avatarUrl: true } },
                        brandProfile: { select: { companyName: true, logoUrl: true } },
                    },
                },
            },
        });
        await this.prisma.conversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } });
        return message;
    }
    async createConversation(userId, otherUserId) {
        const existing = await this.prisma.conversation.findFirst({
            where: {
                members: {
                    every: { userId: { in: [userId, otherUserId] } },
                },
                collaborationId: null,
            },
            include: { members: true },
        });
        if (existing && existing.members.length === 2)
            return existing;
        return this.prisma.conversation.create({
            data: {
                members: { create: [{ userId }, { userId: otherUserId }] },
            },
            include: { members: true },
        });
    }
    async markConversationRead(userId, conversationId) {
        return this.prisma.conversationMember.updateMany({
            where: { conversationId, userId },
            data: { lastReadAt: new Date() },
        });
    }
    async getConversationMembers(conversationId) {
        return this.prisma.conversationMember.findMany({ where: { conversationId } });
    }
};
exports.MessagesService = MessagesService;
exports.MessagesService = MessagesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MessagesService);
//# sourceMappingURL=messages.service.js.map