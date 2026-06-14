import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, paginate } from '../common/dto/pagination.dto';

@Injectable()
export class MessagesService {
  constructor(private prisma: PrismaService) {}

  async getConversations(userId: string) {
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

  async getMessages(userId: string, conversationId: string, pagination: PaginationDto) {
    const member = await this.prisma.conversationMember.findUnique({
      where: { conversationId_userId: { conversationId, userId } },
    });
    if (!member) throw new ForbiddenException('Not a member of this conversation');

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

    return paginate(data.reverse(), total, page, limit);
  }

  async sendMessage(userId: string, conversationId: string, body: string, attachmentUrl?: string) {
    const member = await this.prisma.conversationMember.findUnique({
      where: { conversationId_userId: { conversationId, userId } },
    });
    if (!member) throw new ForbiddenException('Not a member of this conversation');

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

    // Update conversation updatedAt
    await this.prisma.conversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } });

    return message;
  }

  async createConversation(userId: string, otherUserId: string) {
    // Check if conversation already exists between these two users
    const existing = await this.prisma.conversation.findFirst({
      where: {
        members: {
          every: { userId: { in: [userId, otherUserId] } },
        },
        collaborationId: null,
      },
      include: { members: true },
    });

    if (existing && existing.members.length === 2) return existing;

    return this.prisma.conversation.create({
      data: {
        members: { create: [{ userId }, { userId: otherUserId }] },
      },
      include: { members: true },
    });
  }

  async markConversationRead(userId: string, conversationId: string) {
    return this.prisma.conversationMember.updateMany({
      where: { conversationId, userId },
      data: { lastReadAt: new Date() },
    });
  }

  async getConversationMembers(conversationId: string) {
    return this.prisma.conversationMember.findMany({ where: { conversationId } });
  }
}
