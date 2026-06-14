import { PrismaService } from '../prisma/prisma.service';
export declare class ReviewsService {
    private prisma;
    constructor(prisma: PrismaService);
    createReview(reviewerId: string, reviewedId: string, rating: number, comment?: string): Promise<{
        id: string;
        createdAt: Date;
        rating: number;
        reviewerId: string;
        reviewedId: string;
        comment: string | null;
    }>;
    getReviews(reviewedId: string): Promise<({
        reviewer: {
            creatorProfile: {
                displayName: string;
                avatarUrl: string;
            };
            brandProfile: {
                companyName: string;
                logoUrl: string;
            };
        };
    } & {
        id: string;
        createdAt: Date;
        rating: number;
        reviewerId: string;
        reviewedId: string;
        comment: string | null;
    })[]>;
}
