import { ReviewsService } from './reviews.service';
export declare class ReviewsController {
    private service;
    constructor(service: ReviewsService);
    createReview(reviewerId: string, reviewedId: string, body: {
        rating: number;
        comment?: string;
    }): Promise<{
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
