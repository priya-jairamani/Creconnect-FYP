import { Test, TestingModule } from '@nestjs/testing';
import { CampaignsService } from './campaigns.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import {
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { CampaignStatus } from '@prisma/client';

const mockPrisma = {
  brandProfile: { findUnique: jest.fn() },
  creatorProfile: { findUnique: jest.fn() },
  campaign: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
  },
  campaignApplication: {
    findUnique: jest.fn(),
    create: jest.fn(),
    findMany: jest.fn(),
    update: jest.fn(),
  },
  brandMetrics: { update: jest.fn() },
  collaboration: { create: jest.fn() },
};

const mockNotifications = {
  create: jest.fn(),
};

describe('CampaignsService', () => {
  let service: CampaignsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CampaignsService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: NotificationsService, useValue: mockNotifications },
      ],
    }).compile();

    service = module.get<CampaignsService>(CampaignsService);
    jest.clearAllMocks();
  });

  // ── create() ──────────────────────────────────────────────────────────

  describe('create()', () => {
    const userId = 'user-brand-1';
    const createDto = {
      title: 'Summer Campaign',
      description: 'Promote our summer line',
      niche: 'Fashion',
      platforms: ['INSTAGRAM'],
      budgetMin: 500,
      budgetMax: 1000,
      currency: 'USD',
      deadline: new Date(Date.now() + 86_400_000).toISOString(),
      deliverables: ['2 posts'],
    };

    it('creates a campaign when brand profile exists', async () => {
      const brand = { id: 'brand-1', userId };
      const createdCampaign = { id: 'camp-1', brandId: brand.id, ...createDto };

      mockPrisma.brandProfile.findUnique.mockResolvedValue(brand);
      mockPrisma.campaign.create.mockResolvedValue(createdCampaign);
      // brandMetrics.update may fail gracefully
      mockPrisma.brandMetrics.update.mockRejectedValue(new Error('no metrics'));

      const result = await service.create(userId, createDto as any);

      expect(result.id).toBe('camp-1');
      expect(mockPrisma.campaign.create).toHaveBeenCalledTimes(1);
    });

    it('throws NotFoundException when brand profile does not exist', async () => {
      mockPrisma.brandProfile.findUnique.mockResolvedValue(null);

      await expect(service.create(userId, createDto as any)).rejects.toThrow(NotFoundException);
      expect(mockPrisma.campaign.create).not.toHaveBeenCalled();
    });
  });

  // ── findAll() ─────────────────────────────────────────────────────────

  describe('findAll()', () => {
    it('returns paginated list of published campaigns', async () => {
      const campaigns = [
        { id: 'c1', title: 'Camp 1', status: CampaignStatus.PUBLISHED },
        { id: 'c2', title: 'Camp 2', status: CampaignStatus.PUBLISHED },
      ];

      mockPrisma.campaign.findMany.mockResolvedValue(campaigns);
      mockPrisma.campaign.count.mockResolvedValue(2);

      const result = await service.findAll({ page: 1, limit: 20 });

      expect(result.data).toHaveLength(2);
      expect(result.total).toBe(2);
      // Only published campaigns should be queried
      expect(mockPrisma.campaign.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ status: CampaignStatus.PUBLISHED }),
        }),
      );
    });

    it('applies niche filter when provided', async () => {
      mockPrisma.campaign.findMany.mockResolvedValue([]);
      mockPrisma.campaign.count.mockResolvedValue(0);

      await service.findAll({ page: 1, limit: 20 }, { niche: 'Fashion' });

      expect(mockPrisma.campaign.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ niche: 'Fashion' }),
        }),
      );
    });
  });

  // ── apply() ───────────────────────────────────────────────────────────

  describe('apply()', () => {
    const userId = 'user-creator-1';
    const campaignId = 'camp-1';
    const applyDto = { coverLetter: 'I am a great fit', proposedRate: 800 };

    const creator = { id: 'creator-1', userId, displayName: 'Jane Creator' };
    const campaign = {
      id: campaignId,
      title: 'Summer Campaign',
      status: CampaignStatus.PUBLISHED,
      brand: { userId: 'brand-user-1' },
    };

    it('creates an application when creator applies to a published campaign', async () => {
      const application = { id: 'app-1', campaignId, creatorId: creator.id, ...applyDto };

      mockPrisma.creatorProfile.findUnique.mockResolvedValue(creator);
      mockPrisma.campaign.findUnique.mockResolvedValue(campaign);
      mockPrisma.campaignApplication.findUnique.mockResolvedValue(null);
      mockPrisma.campaignApplication.create.mockResolvedValue(application);
      mockNotifications.create.mockResolvedValue(undefined);

      const result = await service.apply(userId, campaignId, applyDto as any);

      expect(result.id).toBe('app-1');
      expect(mockPrisma.campaignApplication.create).toHaveBeenCalledTimes(1);
      expect(mockNotifications.create).toHaveBeenCalledTimes(1);
    });

    it('throws NotFoundException when creator profile does not exist', async () => {
      mockPrisma.creatorProfile.findUnique.mockResolvedValue(null);

      await expect(service.apply(userId, campaignId, applyDto as any)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('throws NotFoundException when campaign does not exist', async () => {
      mockPrisma.creatorProfile.findUnique.mockResolvedValue(creator);
      mockPrisma.campaign.findUnique.mockResolvedValue(null);

      await expect(service.apply(userId, campaignId, applyDto as any)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('throws BadRequestException when campaign is not published', async () => {
      mockPrisma.creatorProfile.findUnique.mockResolvedValue(creator);
      mockPrisma.campaign.findUnique.mockResolvedValue({
        ...campaign,
        status: CampaignStatus.DRAFT,
      });

      await expect(service.apply(userId, campaignId, applyDto as any)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('throws ConflictException on duplicate application', async () => {
      mockPrisma.creatorProfile.findUnique.mockResolvedValue(creator);
      mockPrisma.campaign.findUnique.mockResolvedValue(campaign);
      mockPrisma.campaignApplication.findUnique.mockResolvedValue({
        id: 'existing-app',
        campaignId,
        creatorId: creator.id,
      });

      await expect(service.apply(userId, campaignId, applyDto as any)).rejects.toThrow(
        ConflictException,
      );
      expect(mockPrisma.campaignApplication.create).not.toHaveBeenCalled();
    });
  });
});
