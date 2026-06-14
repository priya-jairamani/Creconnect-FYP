import { ReportsService } from './reports.service';
import { ReportType } from '@prisma/client';
export declare class ReportsController {
    private service;
    constructor(service: ReportsService);
    createReport(userId: string, body: {
        reportedId: string;
        type: ReportType;
        details?: string;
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
    getMyReports(userId: string): Promise<({
        reported: {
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
    })[]>;
}
