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
exports.SearchService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const pagination_dto_1 = require("../common/dto/pagination.dto");
let SearchService = class SearchService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async searchCreators(filters) {
        const { query, niche, location, minFollowers, maxFollowers, minEngagement, isVerified, platforms, minRating, page = 1, limit = 20, sortBy = 'rating', sortOrder = 'desc', } = filters;
        const skip = (page - 1) * limit;
        const where = {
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
        if (niche)
            where.niche = { contains: niche, mode: 'insensitive' };
        if (location)
            where.location = { contains: location, mode: 'insensitive' };
        if (isVerified !== undefined)
            where.isVerified = isVerified;
        if (minRating)
            where.rating = { gte: minRating };
        if (minFollowers || maxFollowers) {
            where.metrics = {};
            if (minFollowers)
                where.metrics.totalFollowers = { gte: minFollowers };
            if (maxFollowers)
                where.metrics = { ...where.metrics, totalFollowers: { ...where.metrics?.totalFollowers, lte: maxFollowers } };
        }
        if (minEngagement) {
            where.metrics = { ...where.metrics, avgEngagementRate: { gte: minEngagement } };
        }
        if (platforms?.length) {
            where.platforms = { some: { platform: { in: platforms }, isConnected: true } };
        }
        const orderBy = {};
        if (sortBy === 'rating')
            orderBy.rating = sortOrder;
        else if (sortBy === 'followers')
            orderBy.metrics = { totalFollowers: sortOrder };
        else if (sortBy === 'engagement')
            orderBy.metrics = { avgEngagementRate: sortOrder };
        else
            orderBy.rating = 'desc';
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
        return (0, pagination_dto_1.paginate)(data, total, page, limit);
    }
    async searchBrands(filters) {
        const { query, industry, location, minBudget, maxBudget, isVerified, page = 1, limit = 20 } = filters;
        const skip = (page - 1) * limit;
        const where = { user: { status: 'APPROVED' } };
        if (query) {
            where.OR = [
                { companyName: { contains: query, mode: 'insensitive' } },
                { industry: { contains: query, mode: 'insensitive' } },
                { description: { contains: query, mode: 'insensitive' } },
            ];
        }
        if (industry)
            where.industry = { contains: industry, mode: 'insensitive' };
        if (location)
            where.location = { contains: location, mode: 'insensitive' };
        if (isVerified !== undefined)
            where.isVerified = isVerified;
        if (minBudget)
            where.budgetMax = { gte: minBudget };
        if (maxBudget)
            where.budgetMin = { lte: maxBudget };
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
        return (0, pagination_dto_1.paginate)(data, total, page, limit);
    }
    async searchCampaigns(query, filters, pagination) {
        const { page = 1, limit = 20 } = pagination;
        const skip = (page - 1) * limit;
        const where = { status: 'PUBLISHED' };
        if (query) {
            where.OR = [
                { title: { contains: query, mode: 'insensitive' } },
                { description: { contains: query, mode: 'insensitive' } },
                { niche: { contains: query, mode: 'insensitive' } },
            ];
        }
        if (filters?.niche)
            where.niche = { contains: filters.niche, mode: 'insensitive' };
        if (filters?.budgetMin)
            where.budgetMax = { gte: Number(filters.budgetMin) };
        if (filters?.budgetMax)
            where.budgetMin = { lte: Number(filters.budgetMax) };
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
        return (0, pagination_dto_1.paginate)(data, total, page, limit);
    }
};
exports.SearchService = SearchService;
exports.SearchService = SearchService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SearchService);
//# sourceMappingURL=search.service.js.map