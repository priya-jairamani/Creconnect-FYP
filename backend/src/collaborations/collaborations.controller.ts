import {
  Controller,
  Get,
  Patch,
  Post,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Role } from '@prisma/client';

import { CollaborationsService } from './collaborations.service';
import {
  UpdateStatusDto,
  CreateMilestoneDto,
  SubmitContentDto,
} from './dto/collaboration.dto';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Collaborations')
@ApiBearerAuth()
@Controller('collaborations')
export class CollaborationsController {
  constructor(private service: CollaborationsService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get all collaborations for the current user' })
  findAll(@CurrentUser('id') userId: string) {
    return this.service.findAll(userId);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get collaboration details by ID' })
  findOne(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.service.findOne(id, userId);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Update collaboration status' })
  updateStatus(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateStatusDto,
  ) {
    return this.service.updateStatus(id, userId, dto.status);
  }

  @Post(':id/milestones')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.BRAND)
  @ApiOperation({ summary: 'Create a milestone (brand only)' })
  createMilestone(
    @Param('id') collaborationId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: CreateMilestoneDto,
  ) {
    return this.service.createMilestone(collaborationId, userId, dto);
  }

  @Patch(':id/milestones/:milestoneId/complete')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Mark a milestone as complete' })
  completeMilestone(
    @Param('id') collaborationId: string,
    @Param('milestoneId') milestoneId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.service.completeMilestone(collaborationId, milestoneId, userId);
  }

  @Post(':id/content')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.CREATOR)
  @ApiOperation({ summary: 'Submit a content item (creator only)' })
  submitContent(
    @Param('id') collaborationId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: SubmitContentDto,
  ) {
    return this.service.submitContent(collaborationId, userId, dto);
  }
}
