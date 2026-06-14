import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { CampaignsService } from './campaigns.service';
import { CreateCampaignDto, UpdateCampaignDto, ApplyToCampaignDto } from './dto/campaign.dto';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Role } from '@prisma/client';

@ApiTags('Campaigns')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('campaigns')
export class CampaignsController {
  constructor(private service: CampaignsService) {}

  @Post()
  @Roles(Role.BRAND)
  @ApiOperation({ summary: 'Create campaign' })
  create(@CurrentUser('id') userId: string, @Body() dto: CreateCampaignDto) {
    return this.service.create(userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List published campaigns (creators browse)' })
  findAll(@Query() pagination: PaginationDto, @Query('niche') niche?: string, @Query('platform') platform?: string) {
    return this.service.findAll(pagination, { niche, platform });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get campaign details' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.BRAND)
  @ApiOperation({ summary: 'Update campaign' })
  update(@CurrentUser('id') userId: string, @Param('id') id: string, @Body() dto: UpdateCampaignDto) {
    return this.service.update(userId, id, dto);
  }

  @Delete(':id')
  @Roles(Role.BRAND)
  @ApiOperation({ summary: 'Delete campaign' })
  delete(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.service.delete(userId, id);
  }

  @Post(':id/apply')
  @Roles(Role.CREATOR)
  @ApiOperation({ summary: 'Apply to campaign' })
  apply(@CurrentUser('id') userId: string, @Param('id') campaignId: string, @Body() dto: ApplyToCampaignDto) {
    return this.service.apply(userId, campaignId, dto);
  }

  @Get(':id/applications')
  @Roles(Role.BRAND)
  @ApiOperation({ summary: 'Get campaign applications' })
  getApplications(@CurrentUser('id') userId: string, @Param('id') campaignId: string) {
    return this.service.getApplications(userId, campaignId);
  }

  @Patch('applications/:applicationId/:action')
  @Roles(Role.BRAND)
  @ApiOperation({ summary: 'Accept or reject an application' })
  respondApplication(
    @CurrentUser('id') userId: string,
    @Param('applicationId') applicationId: string,
    @Param('action') action: 'accept' | 'reject',
  ) {
    return this.service.respondApplication(userId, applicationId, action);
  }
}
