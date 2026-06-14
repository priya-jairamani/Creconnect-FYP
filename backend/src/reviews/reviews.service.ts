import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async createReview(reviewerId: string, reviewedId: string, rating: number, comment?: string) {
    if (rating < 1 || rating > 5) throw new BadRequestException('Rating must be between 1 and 5');
    if (reviewerId === reviewedId) throw new BadRequestException('Cannot review yourself');

    const existing = await this.prisma.review.findUnique({
      where: { reviewerId_reviewedId: { reviewerId, reviewedId } },
    });
    if (existing) throw new ConflictException('You have already reviewed this user');

    const review = await this.prisma.review.create({ data: { reviewerId, reviewedId, rating, comment } });

    // Update creator rating
    const reviewed = await this.prisma.user.findUnique({ where: { id: reviewedId } });
    if (reviewed?.role === Role.CREATOR) {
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

  async getReviews(reviewedId: string) {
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
}
