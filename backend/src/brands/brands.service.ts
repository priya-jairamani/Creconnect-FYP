import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateBrandProfileDto } from './dto/brand.dto';
import { PaginationDto, paginate } from '../common/dto/pagination.dto';

@Injectable()
export class BrandsService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: string) {
    const profile = await this.prisma.brandProfile.findUnique({
      where: { userId },
      include: { metrics: true, user: { select: { email: true, status: true } } },
    });
    if (!profile) throw new NotFoundException('Brand profile not found');
    return profile;
  }

  async updateProfile(userId: string, dto: UpdateBrandProfileDto) {
    const profile = await this.prisma.brandProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Brand profile not found');
    return this.prisma.brandProfile.update({ where: { userId }, data: dto });
  }

  async getStats(userId: string) {
    const profile = await this.prisma.brandProfile.findUnique({
      where: { userId },
      include: { metrics: true },
    });
    if (!profile) throw new NotFoundException('Brand profile not found');

    const [pendingOffers, activeCollabs, messagesWaiting] = await Promise.all([
      this.prisma.campaignApplication.count({ where: { campaign: { brandId: profile.id }, status: 'PENDING' } }),
      this.prisma.collaboration.count({ where: { brandId: profile.id, status: 'ACTIVE' } }),
      this.prisma.message.count({
        where: {
          conversation: { members: { some: { userId } } },
          senderId: { not: userId },
          isRead: false,
        },
      }),
    ]);

    return {
      totalCampaigns: profile.metrics?.totalCampaigns ?? 0,
      activeCollaborations: activeCollabs,
      pendingOffers,
      messagesWaiting,
      totalSpend: profile.metrics?.totalSpend ?? 0,
      totalReach: profile.metrics?.totalReach ?? 0,
      avgEngagement: profile.metrics?.avgEngagement ?? 0,
    };
  }

  async getCampaigns(userId: string, pagination: PaginationDto) {
    const profile = await this.prisma.brandProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Brand profile not found');

    const { page = 1, limit = 20 } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.campaign.findMany({
        where: { brandId: profile.id },
        include: { _count: { select: { applications: true, collaborations: true } } },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.campaign.count({ where: { brandId: profile.id } }),
    ]);

    return paginate(data, total, page, limit);
  }

  async listForCreators(pagination: PaginationDto) {
    const { page = 1, limit = 20 } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.brandProfile.findMany({
        where: { user: { status: 'APPROVED' }, isVerified: true },
        include: { metrics: true },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.brandProfile.count({ where: { user: { status: 'APPROVED' }, isVerified: true } }),
    ]);

    return paginate(data, total, page, limit);
  }
}
