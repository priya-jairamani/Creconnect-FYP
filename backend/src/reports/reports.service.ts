import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ReportType } from '@prisma/client';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async createReport(reporterId: string, reportedId: string, type: ReportType, details?: string) {
    const existing = await this.prisma.report.findFirst({
      where: { reporterId, reportedId, status: 'PENDING' },
    });
    if (existing) throw new ConflictException('You already have a pending report against this user');

    return this.prisma.report.create({
      data: { reporterId, reportedId, type, details },
    });
  }

  async getMyReports(userId: string) {
    return this.prisma.report.findMany({
      where: { reporterId: userId },
      include: {
        reported: {
          select: {
            creatorProfile: { select: { displayName: true } },
            brandProfile: { select: { companyName: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
