import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ReviewsService } from './reviews.service';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Reviews')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Controller('reviews')
export class ReviewsController {
  constructor(private service: ReviewsService) {}

  @Post('user/:userId')
  @ApiOperation({ summary: 'Submit a review for a user' })
  createReview(
    @CurrentUser('id') reviewerId: string,
    @Param('userId') reviewedId: string,
    @Body() body: { rating: number; comment?: string },
  ) {
    return this.service.createReview(reviewerId, reviewedId, body.rating, body.comment);
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get all reviews for a user' })
  getReviews(@Param('userId') reviewedId: string) {
    return this.service.getReviews(reviewedId);
  }
}
