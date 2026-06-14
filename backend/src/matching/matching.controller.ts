import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { MatchingService } from './matching.service';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '@prisma/client';

@ApiTags('Matching')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('matching')
export class MatchingController {
  constructor(private service: MatchingService) {}

  @Get('campaign/:campaignId')
  @Roles(Role.BRAND)
  @ApiOperation({ summary: 'Get AI-matched creators for a campaign' })
  getMatchesForCampaign(
    @Param('campaignId') campaignId: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.getMatchesForCampaign(campaignId, limit ? Number(limit) : 10);
  }

  @Get('recommended')
  @Roles(Role.BRAND)
  @ApiOperation({ summary: 'Get recommended creators for brand dashboard' })
  getRecommended(@CurrentUser('id') userId: string, @Query('limit') limit?: string) {
    return this.service.getRecommendedCreatorsForBrand(userId, limit ? Number(limit) : 6);
  }
}
