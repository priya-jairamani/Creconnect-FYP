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
exports.ReviewsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
let ReviewsService = class ReviewsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createReview(reviewerId, reviewedId, rating, comment) {
        if (rating < 1 || rating > 5)
            throw new common_1.BadRequestException('Rating must be between 1 and 5');
        if (reviewerId === reviewedId)
            throw new common_1.BadRequestException('Cannot review yourself');
        const existing = await this.prisma.review.findUnique({
            where: { reviewerId_reviewedId: { reviewerId, reviewedId } },
        });
        if (existing)
            throw new common_1.ConflictException('You have already reviewed this user');
        const review = await this.prisma.review.create({ data: { reviewerId, reviewedId, rating, comment } });
        const reviewed = await this.prisma.user.findUnique({ where: { id: reviewedId } });
        if (reviewed?.role === client_1.Role.CREATOR) {
            const creator = await this.prisma.creatorProfile.findUnique({ where: { userId: reviewedId } });
            if (creator) {
                const allReviews = await this.prisma.review.findMany({ where: { reviewedId } });
                const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
                await this.prisma.creatorProfile.update({
                    where: { id: creator.id },
                    data: { rating: Math.round(avgRating * 10) / 10, ratingCount: allReviews.length },
                });
            }
        }
        return review;
    }
    async getReviews(reviewedId) {
        return this.prisma.review.findMany({
            where: { reviewedId },
            include: {
                reviewer: {
                    select: {
                        creatorProfile: { select: { displayName: true, avatarUrl: true } },
                        brandProfile: { select: { companyName: true, logoUrl: true } },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
};
exports.ReviewsService = ReviewsService;
exports.ReviewsService = ReviewsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReviewsService);
//# sourceMappingURL=reviews.service.js.map