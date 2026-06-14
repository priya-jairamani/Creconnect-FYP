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
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const notifications_service_1 = require("../notifications/notifications.service");
const pagination_dto_1 = require("../common/dto/pagination.dto");
const client_1 = require("@prisma/client");
let AdminService = class AdminService {
    constructor(prisma, notifications) {
        this.prisma = prisma;
        this.notifications = notifications;
    }
    async getUsers(pagination, filters) {
        const { page = 1, limit = 20 } = pagination;
        const skip = (page - 1) * limit;
        const where = {};
        if (filters?.role)
            where.role = filters.role;
        if (filters?.status)
            where.status = filters.status;
        if (filters?.query)
            where.email = { contains: filters.query, mode: 'insensitive' };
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
        return (0, pagination_dto_1.paginate)(data.map((u) => ({ ...u, passwordHash: undefined, refreshToken: undefined })), total, page, limit);
    }
    async updateUserStatus(adminId, userId, status, reason) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        await this.prisma.user.update({ where: { id: userId }, data: { status } });
        const action = status === 'APPROVED' ? client_1.AuditAction.USER_APPROVED
            : status === 'REJECTED' ? client_1.AuditAction.USER_REJECTED
                : client_1.AuditAction.USER_SUSPENDED;
        await this.logAction(adminId, action, userId, 'User', reason);
        const title = status === 'APPROVED' ? 'Account Approved!' : status === 'REJECTED' ? 'Account Rejected' : 'Account Suspended';
        const body = status === 'APPROVED'
            ? 'Your CreConnect account has been approved. Welcome aboard!'
            : status === 'REJECTED'
                ? 'Your account application was not approved. Please contact support.'
                : 'Your account has been suspended. Contact support for more information.';
        await this.notifications.create({ userId, type: status === 'APPROVED' ? 'ACCOUNT_APPROVED' : 'ACCOUNT_REJECTED', title, body });
        return { message: `User status updated to ${status}` };
    }
    async getContentItems(pagination, status) {
        const { page = 1, limit = 20 } = pagination;
        const skip = (page - 1) * limit;
        const where = status ? { status } : {};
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
        return (0, pagination_dto_1.paginate)(data, total, page, limit);
    }
    async moderateContent(adminId, contentId, status) {
        const content = await this.prisma.contentItem.update({ where: { id: contentId }, data: { status } });
        const action = status === 'approved' ? client_1.AuditAction.CONTENT_APPROVED : client_1.AuditAction.CONTENT_REJECTED;
        await this.logAction(adminId, action, contentId, 'ContentItem');
        return content;
    }
    async getReports(pagination, status) {
        const { page = 1, limit = 20 } = pagination;
        const skip = (page - 1) * limit;
        const where = status ? { status } : {};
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
        return (0, pagination_dto_1.paginate)(data, total, page, limit);
    }
    async resolveReport(adminId, reportId, action, resolution) {
        const report = await this.prisma.report.findUnique({ where: { id: reportId } });
        if (!report)
            throw new common_1.NotFoundException('Report not found');
        const status = action === 'resolve' ? 'RESOLVED' : 'DISMISSED';
        const updated = await this.prisma.report.update({
            where: { id: reportId },
            data: { status, resolvedAt: new Date(), resolution },
        });
        const auditAction = action === 'resolve' ? client_1.AuditAction.REPORT_RESOLVED : client_1.AuditAction.REPORT_DISMISSED;
        await this.logAction(adminId, auditAction, reportId, 'Report', resolution);
        return updated;
    }
    async sendAnnouncement(adminId, body, audience) {
        const result = await this.notifications.sendSystemAnnouncement(body, audience);
        await this.logAction(adminId, client_1.AuditAction.ANNOUNCEMENT_SENT, adminId, 'System', body);
        return result;
    }
    async getAuditLogs(pagination) {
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
        return (0, pagination_dto_1.paginate)(data, total, page, limit);
    }
    async logAction(adminId, action, targetId, targetType, reason) {
        await this.prisma.adminAction.create({
            data: { adminId, action, targetId, targetType, reason },
        });
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notifications_service_1.NotificationsService])
], AdminService);
//# sourceMappingURL=admin.service.js.map