import {
  Injectable, NotFoundException, ForbiddenException, ConflictException, BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateCampaignDto, UpdateCampaignDto, ApplyToCampaignDto } from './dto/campaign.dto';
import { PaginationDto, paginate } from '../common/dto/pagination.dto';
import { CampaignStatus, NotificationType } from '@prisma/client';

@Injectable()
export class CampaignsService {
  constructor(
    private prisma: PrismaService,
    private notifications: NotificationsService,
  ) {}

  async create(userId: string, dto: CreateCampaignDto) {
    const brand = await this.prisma.brandProfile.findUnique({ where: { userId } });
    if (!brand) throw new NotFoundException('Brand profile not found');

    const campaign = await this.prisma.campaign.create({
      data: { brandId: brand.id, ...dto, deadline: new Date(dto.deadline) },
    });

    await this.prisma.brandMetrics.update({
      where: { brandId: brand.id },
      data: { totalCampaigns: { increment: 1 } },
    }).catch(() => {});

    return campaign;
  }

  async findAll(pagination: PaginationDto, filters?: any) {
    const { page = 1, limit = 20 } = pagination;
    const skip = (page - 1) * limit;

    const where: any = { status: CampaignStatus.PUBLISHED };
    if (filters?.niche) where.niche = filters.niche;
    if (filters?.platform) where.platforms = { has: filters.platform };

    const [data, total] = await Promise.all([
      this.prisma.campaign.findMany({
        where,
        include: { brand: { select: { companyName: true, logoUrl: true, isVerified: true } }, _count: { select: { applications: true } } },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.campaign.count({ where }),
    ]);

    return paginate(data, total, page, limit);
  }

  async findOne(id: string) {
    const campaign = await this.prisma.campaign.findUnique({
      where: { id },
      include: {
        brand: { select: { companyName: true, logoUrl: true, isVerified: true, industry: true } },
        _count: { select: { applications: true, collaborations: true } },
      },
    });
    if (!campaign) throw new NotFoundException('Campaign not found');
    return campaign;
  }

  async update(userId: string, campaignId: string, dto: UpdateCampaignDto) {
    const brand = await this.prisma.brandProfile.findUnique({ where: { userId } });
    const campaign = await this.prisma.campaign.findUnique({ where: { id: campaignId } });
    if (!campaign) throw new NotFoundException('Campaign not found');
    if (campaign.brandId !== brand?.id) throw new ForbiddenException('Not your campaign');

    const data: any = { ...dto };
    if (dto.deadline) data.deadline = new Date(dto.deadline);
    if (dto.status === CampaignStatus.PUBLISHED && !campaign.publishedAt) data.publishedAt = new Date();
    if (dto.status === CampaignStatus.COMPLETED) data.completedAt = new Date();

    return this.prisma.campaign.update({ where: { id: campaignId }, data });
  }

  async delete(userId: string, campaignId: string) {
    const brand = await this.prisma.brandProfile.findUnique({ where: { userId } });
    const campaign = await this.prisma.campaign.findUnique({ where: { id: campaignId } });
    if (!campaign) throw new NotFoundException('Campaign not found');
    if (campaign.brandId !== brand?.id) throw new ForbiddenException('Not your campaign');
    if (campaign.status === CampaignStatus.COMPLETED) throw new BadRequestException('Cannot delete completed campaign');

    return this.prisma.campaign.delete({ where: { id: campaignId } });
  }

  async apply(userId: string, campaignId: string, dto: ApplyToCampaignDto) {
    const creator = await this.prisma.creatorProfile.findUnique({ where: { userId } });
    if (!creator) throw new NotFoundException('Creator profile not found');

    const campaign = await this.prisma.campaign.findUnique({ where: { id: campaignId }, include: { brand: true } });
    if (!campaign) throw new NotFoundException('Campaign not found');
    if (campaign.status !== CampaignStatus.PUBLISHED) throw new BadRequestException('Campaign is not accepting applications');

    const existing = await this.prisma.campaignApplication.findUnique({
      where: { campaignId_creatorId: { campaignId, creatorId: creator.id } },
    });
    if (existing) throw new ConflictException('Already applied to this campaign');

    const application = await this.prisma.campaignApplication.create({
      data: { campaignId, creatorId: creator.id, ...dto },
    });

    // Notify brand
    await this.notifications.create({
      userId: campaign.brand.userId,
      type: NotificationType.COLLAB_REQUEST,
      title: 'New Campaign Application',
      body: `${creator.displayName} applied to your campaign "${campaign.title}"`,
      metadata: { campaignId, creatorId: creator.id, applicationId: application.id },
    });

    return application;
  }

  async getApplications(userId: string, campaignId: string) {
    const brand = await this.prisma.brandProfile.findUnique({ where: { userId } });
    const campaign = await this.prisma.campaign.findUnique({ where: { id: campaignId } });
    if (!campaign) throw new NotFoundException('Campaign not found');
    if (campaign.brandId !== brand?.id) throw new ForbiddenException();

    return this.prisma.campaignApplication.findMany({
      where: { campaignId },
      include: {
        creator: { include: { platforms: true, metrics: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async respondApplication(userId: string, applicationId: string, action: 'accept' | 'reject') {
    const brand = await this.prisma.brandProfile.findUnique({ where: { userId } });
    const application = await this.prisma.campaignApplication.findUnique({
      where: { id: applicationId },
      include: { campaign: true, creator: true },
    });
    if (!application) throw new NotFoundException('Application not found');
    if (application.campaign.brandId !== brand?.id) throw new ForbiddenException();

    const status = action === 'accept' ? 'ACCEPTED' : 'REJECTED';
    const updated = await this.prisma.campaignApplication.update({ where: { id: applicationId }, data: { status } });

    // If accepted, create collaboration
    if (action === 'accept') {
      await this.prisma.collaboration.create({
        data: {
          campaignId: application.campaignId,
          creatorId: application.creatorId,
          brandId: brand.id,
          agreedRate: application.proposedRate || application.campaign.budgetMin,
          currency: application.campaign.currency,
          deliverables: application.campaign.deliverables,
        },
      });
    }

    // Notify creator
    const notifType = action === 'accept' ? NotificationType.COLLAB_ACCEPTED : NotificationType.COLLAB_REJECTED;
    const notifTitle = action === 'accept' ? 'Application Accepted!' : 'Application Rejected';
    const notifBody = action === 'accept'
      ? `Your application to "${application.campaign.title}" was accepted!`
      : `Your application to "${application.campaign.title}" was not selected this time.`;

    await this.notifications.create({
      userId: application.creator.userId,
      type: notifType,
      title: notifTitle,
      body: notifBody,
      metadata: { campaignId: application.campaignId, applicationId },
    });

    return updated;
  }
}
