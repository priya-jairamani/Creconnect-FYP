import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { PaginationDto, paginate } from '../common/dto/pagination.dto';
import { AccountStatus, AuditAction } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(
    private prisma: PrismaService,
    private notifications: NotificationsService,
  ) {}

  // ── User Management ──────────────────────────────────────────────────
  async getUsers(pagination: PaginationDto, filters?: any) {
    const { page = 1, limit = 20 } = pagination;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (filters?.role) where.role = filters.role;
    if (filters?.status) where.status = filters.status;
    if (filters?.query) where.email = { contains: filters.query, mode: 'insensitive' };

    const [data, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        include: {
          creatorProfile: { select: { displayName: true, username: true, niche: true, rating: true } },
          brandProfile: { select: { companyName: true, industry: true, isVerified: true } },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);

    return paginate(data.map((u) => ({ ...u, passwordHash: undefined, refreshToken: undefined })), total, page, limit);
  }

  async updateUserStatus(adminId: string, userId: string, status: AccountStatus, reason?: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    await this.prisma.user.update({ where: { id: userId }, data: { status } });

    const action = status === 'APPROVED' ? AuditAction.USER_APPROVED
      : status === 'REJECTED' ? AuditAction.USER_REJECTED
      : AuditAction.USER_SUSPENDED;

    await this.logAction(adminId, action, userId, 'User', reason);

    // Notify user
    const title = status === 'APPROVED' ? 'Account Approved!' : status === 'REJECTED' ? 'Account Rejected' : 'Account Suspended';
    const body = status === 'APPROVED'
      ? 'Your CreConnect account has been approved. Welcome aboard!'
      : status === 'REJECTED'
      ? 'Your account application was not approved. Please contact support.'
      : 'Your account has been suspended. Contact support for more information.';

    await this.notifications.create({ userId, type: status === 'APPROVED' ? 'ACCOUNT_APPROVED' : 'ACCOUNT_REJECTED', title, body });

    return { message: `User status updated to ${status}` };
  }

  // ── Content Management ───────────────────────────────────────────────
  async getContentItems(pagination: PaginationDto, status?: string) {
    const { page = 1, limit = 20 } = pagination;
    const skip = (page - 1) * limit;
    const where: any = status ? { status } : {};

    const [data, total] = await Promise.all([
      this.prisma.contentItem.findMany({
        where,
        include: { creator: { select: { displayName: true, username: true } } },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.contentItem.count({ where }),
    ]);

    return paginate(data, total, page, limit);
  }

  async moderateContent(adminId: string, contentId: string, status: 'approved' | 'rejected') {
    const content = await this.prisma.contentItem.update({ where: { id: contentId }, data: { status } });
    const action = status === 'approved' ? AuditAction.CONTENT_APPROVED : AuditAction.CONTENT_REJECTED;
    await this.logAction(adminId, action, contentId, 'ContentItem');
    return content;
  }

  // ── Reports ──────────────────────────────────────────────────────────
  async getReports(pagination: PaginationDto, status?: string) {
    const { page = 1, limit = 20 } = pagination;
    const skip = (page - 1) * limit;
    const where: any = status ? { status } : {};

    const [data, total] = await Promise.all([
      this.prisma.report.findMany({
        where,
        include: {
          reporter: { select: { email: true, creatorProfile: { select: { displayName: true } }, brandProfile: { select: { companyName: true } } } },
          reported: { select: { email: true, creatorProfile: { select: { displayName: true } }, brandProfile: { select: { companyName: true } } } },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.report.count({ where }),
    ]);

    return paginate(data, total, page, limit);
  }

  async resolveReport(adminId: string, reportId: string, action: 'resolve' | 'dismiss', resolution?: string) {
    const report = await this.prisma.report.findUnique({ where: { id: reportId } });
    if (!report) throw new NotFoundException('Report not found');

    const status = action === 'resolve' ? 'RESOLVED' : 'DISMISSED';
    const updated = await this.prisma.report.update({
      where: { id: reportId },
      data: { status, resolvedAt: new Date(), resolution },
    });

    const auditAction = action === 'resolve' ? AuditAction.REPORT_RESOLVED : AuditAction.REPORT_DISMISSED;
    await this.logAction(adminId, auditAction, reportId, 'Report', resolution);

    return updated;
  }

  // ── Announcements ────────────────────────────────────────────────────
  async sendAnnouncement(adminId: string, body: string, audience: 'all' | 'creators' | 'brands') {
    const result = await this.notifications.sendSystemAnnouncement(body, audience);
    await this.logAction(adminId, AuditAction.ANNOUNCEMENT_SENT, adminId, 'System', body);
    return result;
  }

  // ── Audit Logs ───────────────────────────────────────────────────────
  async getAuditLogs(pagination: PaginationDto) {
    const { page = 1, limit = 20 } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.adminAction.findMany({
        include: { admin: { select: { email: true } } },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.adminAction.count(),
    ]);

    return paginate(data, total, page, limit);
  }

  private async logAction(adminId: string, action: AuditAction, targetId: string, targetType: string, reason?: string) {
    await this.prisma.adminAction.create({
      data: { adminId, action, targetId, targetType, reason },
    });
  }
}
