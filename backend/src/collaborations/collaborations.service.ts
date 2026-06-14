import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CollaborationStatus, Role } from '@prisma/client';
import {
  CreateMilestoneDto,
  SubmitContentDto,
} from './dto/collaboration.dto';

@Injectable()
export class CollaborationsService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    // Determine which profile the user has
    const [creatorProfile, brandProfile] = await Promise.all([
      this.prisma.creatorProfile.findUnique({ where: { userId } }),
      this.prisma.brandProfile.findUnique({ where: { userId } }),
    ]);

    const orConditions: any[] = [];
    if (creatorProfile) orConditions.push({ creatorId: creatorProfile.id });
    if (brandProfile) orConditions.push({ brandId: brandProfile.id });

    if (orConditions.length === 0) {
      throw new NotFoundException('No profile found for this user');
    }

    return this.prisma.collaboration.findMany({
      where: { OR: orConditions },
      include: {
        campaign: {
          select: {
            id: true,
            title: true,
            niche: true,
            contentType: true,
            deadline: true,
            status: true,
          },
        },
        creator: {
          select: {
            id: true,
            displayName: true,
            username: true,
            avatarUrl: true,
            niche: true,
          },
        },
        brand: {
          select: {
            id: true,
            companyName: true,
            logoUrl: true,
            industry: true,
          },
        },
        milestones: {
          orderBy: { dueDate: 'asc' },
        },
        _count: {
          select: { payments: true, contentItems: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    const collaboration = await this.prisma.collaboration.findUnique({
      where: { id },
      include: {
        campaign: true,
        creator: {
          include: {
            platforms: true,
            metrics: true,
          },
        },
        brand: true,
        milestones: { orderBy: { dueDate: 'asc' } },
        payments: { orderBy: { createdAt: 'desc' } },
        contentItems: { orderBy: { createdAt: 'desc' } },
        conversation: {
          select: { id: true },
        },
      },
    });

    if (!collaboration) throw new NotFoundException('Collaboration not found');

    // Verify user is a participant
    await this.assertParticipant(collaboration, userId);

    return collaboration;
  }

  async updateStatus(id: string, userId: string, status: CollaborationStatus) {
    const collaboration = await this.prisma.collaboration.findUnique({
      where: { id },
      include: {
        creator: { select: { userId: true } },
        brand: { select: { userId: true } },
      },
    });

    if (!collaboration) throw new NotFoundException('Collaboration not found');

    const isCreator = collaboration.creator.userId === userId;
    const isBrand = collaboration.brand.userId === userId;

    if (!isCreator && !isBrand) {
      throw new ForbiddenException('You are not a participant of this collaboration');
    }

    // Permission checks per role
    if (isCreator) {
      if (
        status !== CollaborationStatus.COMPLETED &&
        status !== CollaborationStatus.CANCELLED
      ) {
        throw new ForbiddenException('Creators can only mark collaborations as completed or cancelled');
      }
    }

    if (isBrand && !isCreator) {
      if (status !== CollaborationStatus.CANCELLED) {
        throw new ForbiddenException('Brands can only cancel collaborations');
      }
    }

    // Guard against invalid transitions
    if (collaboration.status === CollaborationStatus.COMPLETED) {
      throw new BadRequestException('Collaboration is already completed');
    }
    if (collaboration.status === CollaborationStatus.CANCELLED) {
      throw new BadRequestException('Collaboration is already cancelled');
    }

    const data: any = { status };
    if (status === CollaborationStatus.COMPLETED) {
      data.endDate = new Date();
    }

    return this.prisma.collaboration.update({ where: { id }, data });
  }

  async createMilestone(
    collaborationId: string,
    userId: string,
    dto: CreateMilestoneDto,
  ) {
    const collaboration = await this.prisma.collaboration.findUnique({
      where: { id: collaborationId },
      include: { brand: { select: { userId: true } } },
    });

    if (!collaboration) throw new NotFoundException('Collaboration not found');

    if (collaboration.brand.userId !== userId) {
      throw new ForbiddenException('Only the brand can create milestones');
    }

    if (collaboration.status !== CollaborationStatus.ACTIVE) {
      throw new BadRequestException('Can only add milestones to active collaborations');
    }

    return this.prisma.milestone.create({
      data: {
        collaborationId,
        title: dto.title,
        description: dto.description,
        dueDate: new Date(dto.dueDate),
        amount: dto.amount,
      },
    });
  }

  async completeMilestone(
    collaborationId: string,
    milestoneId: string,
    userId: string,
  ) {
    const milestone = await this.prisma.milestone.findUnique({
      where: { id: milestoneId },
      include: {
        collaboration: {
          include: {
            creator: { select: { userId: true } },
            brand: { select: { userId: true } },
          },
        },
      },
    });

    if (!milestone) throw new NotFoundException('Milestone not found');

    if (milestone.collaborationId !== collaborationId) {
      throw new BadRequestException('Milestone does not belong to this collaboration');
    }

    const { collaboration } = milestone;
    const isCreator = collaboration.creator.userId === userId;
    const isBrand = collaboration.brand.userId === userId;

    if (!isCreator && !isBrand) {
      throw new ForbiddenException('You are not a participant of this collaboration');
    }

    if (milestone.isCompleted) {
      throw new BadRequestException('Milestone is already completed');
    }

    return this.prisma.milestone.update({
      where: { id: milestoneId },
      data: {
        isCompleted: true,
        completedAt: new Date(),
      },
    });
  }

  async submitContent(
    collaborationId: string,
    userId: string,
    dto: SubmitContentDto,
  ) {
    const collaboration = await this.prisma.collaboration.findUnique({
      where: { id: collaborationId },
      include: { creator: { select: { userId: true, id: true } } },
    });

    if (!collaboration) throw new NotFoundException('Collaboration not found');

    if (collaboration.creator.userId !== userId) {
      throw new ForbiddenException('Only the creator can submit content');
    }

    if (collaboration.status !== CollaborationStatus.ACTIVE) {
      throw new BadRequestException('Can only submit content for active collaborations');
    }

    return this.prisma.contentItem.create({
      data: {
        collaborationId,
        creatorId: collaboration.creator.id,
        url: dto.url,
        type: dto.type,
        platform: dto.platform,
        caption: dto.caption,
        status: 'pending',
      },
    });
  }

  // ─── Private helpers ──────────────────────────────────────────────────────

  private async assertParticipant(
    collaboration: { creator: { userId: string }; brand: { userId: string } },
    userId: string,
  ) {
    const isCreator = collaboration.creator.userId === userId;
    const isBrand = collaboration.brand.userId === userId;

    // Allow admins — check user role
    if (!isCreator && !isBrand) {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { role: true },
      });
      if (user?.role !== Role.ADMIN) {
        throw new ForbiddenException('You are not a participant of this collaboration');
      }
    }
  }
}
