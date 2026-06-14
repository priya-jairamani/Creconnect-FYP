import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, paginate } from '../common/dto/pagination.dto';

export interface CreatorSearchFilters {
  query?: string;
  niche?: string;
  location?: string;
  minFollowers?: number;
  maxFollowers?: number;
  minEngagement?: number;
  maxEngagement?: number;
  minRating?: number;
  platforms?: string[];
  isVerified?: boolean;
  page?: number;
  limit?: number;
  sortBy?: 'rating' | 'followers' | 'engagement' | 'matchScore';
  sortOrder?: 'asc' | 'desc';
}

export interface BrandSearchFilters {
  query?: string;
  industry?: string;
  location?: string;
  minBudget?: number;
  maxBudget?: number;
  isVerified?: boolean;
  page?: number;
  limit?: number;
}

@Injectable()
export class SearchService {
  constructor(private prisma: PrismaService) {}

  async searchCreators(filters: CreatorSearchFilters) {
    const {
      query, niche, location, minFollowers, maxFollowers, minEngagement,
      isVerified, platforms, minRating, page = 1, limit = 20,
      sortBy = 'rating', sortOrder = 'desc',
    } = filters;

    const skip = (page - 1) * limit;

    const where: any = {
      user: { status: 'APPROVED' },
    };

    if (query) {
      where.OR = [
        { displayName: { contains: query, mode: 'insensitive' } },
        { username: { contains: query, mode: 'insensitive' } },
        { niche: { contains: query, mode: 'insensitive' } },
        { bio: { contains: query, mode: 'insensitive' } },
      ];
    }

    if (niche) where.niche = { contains: niche, mode: 'insensitive' };
    if (location) where.location = { contains: location, mode: 'insensitive' };
    if (isVerified !== undefined) where.isVerified = isVerified;
    if (minRating) where.rating = { gte: minRating };

    if (minFollowers || maxFollowers) {
      where.metrics = {};
      if (minFollowers) where.metrics.totalFollowers = { gte: minFollowers };
      if (maxFollowers) where.metrics = { ...where.metrics, totalFollowers: { ...where.metrics?.totalFollowers, lte: maxFollowers } };
    }

    if (minEngagement) {
      where.metrics = { ...where.metrics, avgEngagementRate: { gte: minEngagement } };
    }

    if (platforms?.length) {
      where.platforms = { some: { platform: { in: platforms }, isConnected: true } };
    }

    const orderBy: any = {};
    if (sortBy === 'rating') orderBy.rating = sortOrder;
    else if (sortBy === 'followers') orderBy.metrics = { totalFollowers: sortOrder };
    else if (sortBy === 'engagement') orderBy.metrics = { avgEngagementRate: sortOrder };
    else orderBy.rating = 'desc';

    const [data, total] = await Promise.all([
      this.prisma.creatorProfile.findMany({
        where,
        include: { platforms: true, metrics: true },
        skip,
        take: limit,
        orderBy,
      }),
      this.prisma.creatorProfile.count({ where }),
    ]);

    return paginate(data, total, page, limit);
  }

  async searchBrands(filters: BrandSearchFilters) {
    const { query, industry, location, minBudget, maxBudget, isVerified, page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;

    const where: any = { user: { status: 'APPROVED' } };

    if (query) {
      where.OR = [
        { companyName: { contains: query, mode: 'insensitive' } },
        { industry: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
      ];
    }

    if (industry) where.industry = { contains: industry, mode: 'insensitive' };
    if (location) where.location = { contains: location, mode: 'insensitive' };
    if (isVerified !== undefined) where.isVerified = isVerified;
    if (minBudget) where.budgetMax = { gte: minBudget };
    if (maxBudget) where.budgetMin = { lte: maxBudget };

    const [data, total] = await Promise.all([
      this.prisma.brandProfile.findMany({
        where,
        include: { metrics: true },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.brandProfile.count({ where }),
    ]);

    return paginate(data, total, page, limit);
  }

  async searchCampaigns(query: string, filters: any, pagination: PaginationDto) {
    const { page = 1, limit = 20 } = pagination;
    const skip = (page - 1) * limit;

    const where: any = { status: 'PUBLISHED' };

    if (query) {
      where.OR = [
        { title: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
        { niche: { contains: query, mode: 'insensitive' } },
      ];
    }

    if (filters?.niche) where.niche = { contains: filters.niche, mode: 'insensitive' };
    if (filters?.budgetMin) where.budgetMax = { gte: Number(filters.budgetMin) };
    if (filters?.budgetMax) where.budgetMin = { lte: Number(filters.budgetMax) };

    const [data, total] = await Promise.all([
      this.prisma.campaign.findMany({
        where,
        include: { brand: { select: { companyName: true, logoUrl: true, isVerified: true } } },
        skip,
        take: limit,
        orderBy: { publishedAt: 'desc' },
      }),
      this.prisma.campaign.count({ where }),
    ]);

    return paginate(data, total, page, limit);
  }
}
