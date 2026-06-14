import { PrismaService } from '../prisma/prisma.service';
import { NotificationType } from '@prisma/client';
interface CreateNotificationDto {
    userId: string;
    type: NotificationType;
    title: string;
    body: string;
    metadata?: any;
}
export declare class NotificationsService {
    private prisma;
    private gateway;
    constructor(prisma: PrismaService);
    setGateway(gateway: any): void;
    create(dto: CreateNotificationDto): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        title: string;
        type: import(".prisma/client").$Enums.NotificationType;
        body: string;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        isRead: boolean;
    }>;
    getAll(userId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        title: string;
        type: import(".prisma/client").$Enums.NotificationType;
        body: string;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        isRead: boolean;
    }[]>;
    markRead(userId: string, notificationId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
    markAllRead(userId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
    getUnreadCount(userId: string): Promise<{
        count: number;
    }>;
    deleteNotification(userId: string, notificationId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
    sendSystemAnnouncement(body: string, audience: 'all' | 'creators' | 'brands'): Promise<{
        sent: number;
    }>;
}
export {};
