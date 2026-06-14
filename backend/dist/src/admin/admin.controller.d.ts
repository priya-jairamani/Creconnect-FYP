import { AdminService } from './admin.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { AccountStatus } from '@prisma/client';
export declare class AdminController {
    private service;
    constructor(service: AdminService);
    getUsers(pagination: PaginationDto, role?: string, status?: string, query?: string): Promise<import("../common/dto/pagination.dto").PaginatedResult<{
        passwordHash: any;
        refreshToken: any;
        creatorProfile: {
            displayName: string;
            username: string;
            niche: string;
            rating: number;
        };
        brandProfile: {
            companyName: string;
            industry: string;
            isVerified: boolean;
        };
        id: string;
        email: string;
        role: import(".prisma/client").$Enums.Role;
        status: import(".prisma/client").$Enums.AccountStatus;
        isEmailVerified: boolean;
        emailVerifyToken: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>>;
    updateUserStatus(adminId: string, userId: string, body: {
        status: AccountStatus;
        reason?: string;
    }): Promise<{
        message: string;
    }>;
    getContent(pagination: PaginationDto, status?: string): Promise<import("../common/dto/pagination.dto").PaginatedResult<{
        creator: {
            displayName: string;
            username: string;
        };
    } & {
        id: string;
        status: string;
        createdAt: Date;
        updatedAt: Date;
        platform: import(".prisma/client").$Enums.Platform;
        url: string | null;
        creatorId: string;
        type: import(".prisma/client").$Enums.ContentType;
        collaborationId: string | null;
        thumbnailUrl: string | null;
        caption: string | null;
    }>>;
    moderateContent(adminId: string, contentId: string, action: 'approved' | 'rejected'): Promise<{
        id: string;
        status: string;
        createdAt: Date;
        updatedAt: Date;
        platform: import(".prisma/client").$Enums.Platform;
        url: string | null;
        creatorId: string;
        type: import(".prisma/client").$Enums.ContentType;
        collaborationId: string | null;
        thumbnailUrl: string | null;
        caption: string | null;
    }>;
    getReports(pagination: PaginationDto, status?: string): Promise<import("../common/dto/pagination.dto").PaginatedResult<{
        reporter: {
            email: string;
            creatorProfile: {
                displayName: string;
            };
            brandProfile: {
                companyName: string;
            };
        };
        reported: {
            email: string;
            creatorProfile: {
                displayName: string;
            };
            brandProfile: {
                companyName: string;
            };
        };
    } & {
        id: string;
        status: import(".prisma/client").$Enums.ReportStatus;
        createdAt: Date;
        updatedAt: Date;
        type: import(".prisma/client").$Enums.ReportType;
        reporterId: string;
        reportedId: string;
        details: string | null;
        resolvedAt: Date | null;
        resolution: string | null;
    }>>;
    resolveReport(adminId: string, reportId: string, action: 'resolve' | 'dismiss', body: {
        resolution?: string;
    }): Promise<{
        id: string;
        status: import(".prisma/client").$Enums.ReportStatus;
        createdAt: Date;
        updatedAt: Date;
        type: import(".prisma/client").$Enums.ReportType;
        reporterId: string;
        reportedId: string;
        details: string | null;
        resolvedAt: Date | null;
        resolution: string | null;
    }>;
    sendAnnouncement(adminId: string, body: {
        message: string;
        audience: 'all' | 'creators' | 'brands';
    }): Promise<{
        sent: number;
    }>;
    getAuditLogs(pagination: PaginationDto): Promise<import("../common/dto/pagination.dto").PaginatedResult<{
        admin: {
            email: string;
        };
    } & {
        id: string;
        createdAt: Date;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        action: import(".prisma/client").$Enums.AuditAction;
        adminId: string;
        targetId: string;
        targetType: string;
        reason: string | null;
    }>>;
}
