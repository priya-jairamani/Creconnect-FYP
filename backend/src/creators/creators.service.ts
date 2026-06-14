import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateCreatorProfileDto, AddPlatformDto } from './dto/creator.dto';
import { PaginationDto, paginate } from '../common/dto/pagination.dto';

@Injectable()
export class CreatorsService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: string) {
    const profile = await this.prisma.creatorProfile.findUnique({
      where: { userId },
      include: { platforms: true, metrics: true, user: { select: { email: true, status: true } } },
    });
    if (!profile) throw new NotFoundException('Creator profile not found');
    return profile;
  }

  async getPublicProfile(username: string) {
    const profile = await this.prisma.creatorProfile.findUnique({
      where: { username },
      include: {
        platforms: true,
        metrics: true,
        collaborations: {
          where: { status: 'COMPLETED' },
          include: { campaign: { select: { title: true } }, brand: { select: { companyName: true, logoUrl: true } } },
          take: 5,
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!profile) throw new NotFoundException('Creator not found');
    return profile;
  }

  async updateProfile(userId: string, dto: UpdateCreatorProfileDto) {
    const profile = await this.prisma.creatorProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Creator profile not found');

    return this.prisma.creatorProfile.update({ where: { userId }, data: dto });
  }

  async addPlatform(userId: string, dto: AddPlatformDto) {
    const profile = await this.prisma.creatorProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Creator profile not found');

    return this.prisma.socialPlatform.upsert({
      where: { creatorId_platform: { creatorId: profile.id, platform: dto.platform } },
      create: { creatorId: profile.id, ...dto },
      update: { ...dto },
    });
  }

  async removePlatform(userId: string, platformId: string) {
    const profile = await this.prisma.creatorProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Creator profile not found');

    const platform = await this.prisma.socialPlatform.findUnique({ where: { id: platformId } });
    if (!platform || platform.creatorId !== profile.id) throw new ForbiddenException();

    return this.prisma.socialPlatform.delete({ where: { id: platformId } });
  }

  async getCollaborations(userId: string, pagination: PaginationDto) {
    const profile = await this.prisma.creatorProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Creator profile not found');

    const { page = 1, limit = 20 } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.collaboration.findMany({
        where: { creatorId: profile.id },
        include: {
          campaign: { select: { title: true, contentType: true } },
          brand: { select: { companyName: true, logoUrl: true, industry: true } },
          payments: true,
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.collaboration.count({ where: { creatorId: profile.id } }),
    ]);

    return paginate(data, total, page, limit);
  }

  async getOffers(userId: string) {
    const profile = await this.prisma.creatorProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Creator profile not found');

    return this.prisma.campaignApplication.findMany({
      where: { creatorId: profile.id },
      include: {
        campaign: {
          select: { id: true, title: true, budgetMin: true, budgetMax: true, currency: true, deadline: true, brand: { select: { companyName: true, logoUrl: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getStats(userId: string) {
    const profile = await this.prisma.creatorProfile.findUnique({
      where: { userId },
      include: { metrics: true, platforms: true },
    });
    if (!profile) throw new NotFoundException('Creator profile not found');

    const pendingOffers = await this.prisma.campaignApplication.count({
      where: { creatorId: profile.id, status: 'PENDING' },
    });

    const activeCollabs = await this.prisma.collaboration.count({
      where: { creatorId: profile.id, status: 'ACTIVE' },
    });

    return {
      followers: profile.metrics?.totalFollowers ?? 0,
      engagementRate: profile.metrics?.avgEngagementRate ?? 0,
      activeCampaigns: activeCollabs,
      pendingOffers,
      totalEarnings: profile.metrics?.totalEarnings ?? 0,
      authenticityScore: profile.metrics?.authenticityScore ?? 0,
      rating: profile.rating,
    };
  }
}
