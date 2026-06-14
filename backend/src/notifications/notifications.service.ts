import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationType } from '@prisma/client';

interface CreateNotificationDto {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  metadata?: any;
}

@Injectable()
export class NotificationsService {
  private gateway: any; // injected after init to avoid circular dep

  constructor(private prisma: PrismaService) {}

  setGateway(gateway: any) {
    this.gateway = gateway;
  }

  async create(dto: CreateNotificationDto) {
    const notification = await this.prisma.notification.create({ data: dto });

    // Push via WebSocket if user is online
    if (this.gateway) {
      this.gateway.sendToUser(dto.userId, 'notification', notification);
    }

    return notification;
  }

  async getAll(userId: string) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async markRead(userId: string, notificationId: string) {
    return this.prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { isRead: true },
    });
  }

  async markAllRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  }

  async getUnreadCount(userId: string) {
    const count = await this.prisma.notification.count({ where: { userId, isRead: false } });
    return { count };
  }

  async deleteNotification(userId: string, notificationId: string) {
    return this.prisma.notification.deleteMany({ where: { id: notificationId, userId } });
  }

  async sendSystemAnnouncement(body: string, audience: 'all' | 'creators' | 'brands') {
    const roleFilter: any = {};
    if (audience === 'creators') roleFilter.role = 'CREATOR';
    if (audience === 'brands') roleFilter.role = 'BRAND';

    const users = await this.prisma.user.findMany({
      where: { status: 'APPROVED', ...roleFilter },
      select: { id: true },
    });

    const data = users.map((u) => ({
      userId: u.id,
      type: NotificationType.SYSTEM,
      title: 'Platform Announcement',
      body,
    }));

    await this.prisma.notification.createMany({ data });

    // Broadcast to all connected sockets
    if (this.gateway) {
      this.gateway.broadcast('announcement', { body });
    }

    return { sent: data.length };
  }
}
