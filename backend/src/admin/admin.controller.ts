import { Controller, Get, Patch, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Role, AccountStatus } from '@prisma/client';

@ApiTags('Admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@ApiBearerAuth()
@Controller('admin')
export class AdminController {
  constructor(private service: AdminService) {}

  @Get('users')
  @ApiOperation({ summary: 'List all users with filters' })
  getUsers(@Query() pagination: PaginationDto, @Query('role') role?: string, @Query('status') status?: string, @Query('query') query?: string) {
    return this.service.getUsers(pagination, { role, status, query });
  }

  @Patch('users/:id/status')
  @ApiOperation({ summary: 'Approve, reject, or suspend a user' })
  updateUserStatus(
    @CurrentUser('id') adminId: string,
    @Param('id') userId: string,
    @Body() body: { status: AccountStatus; reason?: string },
  ) {
    return this.service.updateUserStatus(adminId, userId, body.status, body.reason);
  }

  @Get('content')
  @ApiOperation({ summary: 'List content items for moderation' })
  getContent(@Query() pagination: PaginationDto, @Query('status') status?: string) {
    return this.service.getContentItems(pagination, status);
  }

  @Patch('content/:id/:action')
  @ApiOperation({ summary: 'Approve or reject content' })
  moderateContent(@CurrentUser('id') adminId: string, @Param('id') contentId: string, @Param('action') action: 'approved' | 'rejected') {
    return this.service.moderateContent(adminId, contentId, action);
  }

  @Get('reports')
  @ApiOperation({ summary: 'List violation reports' })
  getReports(@Query() pagination: PaginationDto, @Query('status') status?: string) {
    return this.service.getReports(pagination, status);
  }

  @Patch('reports/:id/:action')
  @ApiOperation({ summary: 'Resolve or dismiss a report' })
  resolveReport(
    @CurrentUser('id') adminId: string,
    @Param('id') reportId: string,
    @Param('action') action: 'resolve' | 'dismiss',
    @Body() body: { resolution?: string },
  ) {
    return this.service.resolveReport(adminId, reportId, action, body.resolution);
  }

  @Post('announce')
  @ApiOperation({ summary: 'Send system-wide announcement' })
  sendAnnouncement(@CurrentUser('id') adminId: string, @Body() body: { message: string; audience: 'all' | 'creators' | 'brands' }) {
    return this.service.sendAnnouncement(adminId, body.message, body.audience);
  }

  @Get('audit-logs')
  @ApiOperation({ summary: 'Get admin audit log' })
  getAuditLogs(@Query() pagination: PaginationDto) {
    return this.service.getAuditLogs(pagination);
  }
}
