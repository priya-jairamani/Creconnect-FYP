import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '@prisma/client';

@ApiTags('Analytics')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('analytics')
export class AnalyticsController {
  constructor(private service: AnalyticsService) {}

  @Get('brand')
  @Roles(Role.BRAND)
  @ApiOperation({ summary: 'Brand analytics dashboard data' })
  getBrandAnalytics(@CurrentUser('id') userId: string) {
    return this.service.getBrandAnalytics(userId);
  }

  @Get('creator')
  @Roles(Role.CREATOR)
  @ApiOperation({ summary: 'Creator analytics dashboard data' })
  getCreatorAnalytics(@CurrentUser('id') userId: string) {
    return this.service.getCreatorAnalytics(userId);
  }

  @Get('admin')
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Platform-wide admin analytics' })
  getAdminAnalytics() {
    return this.service.getAdminAnalytics();
  }
}
