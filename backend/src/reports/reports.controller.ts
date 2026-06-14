import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { ReportType } from '@prisma/client';

@ApiTags('Reports')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Controller('reports')
export class ReportsController {
  constructor(private service: ReportsService) {}

  @Post()
  @ApiOperation({ summary: 'Submit a violation report' })
  createReport(
    @CurrentUser('id') userId: string,
    @Body() body: { reportedId: string; type: ReportType; details?: string },
  ) {
    return this.service.createReport(userId, body.reportedId, body.type, body.details);
  }

  @Get('my')
  @ApiOperation({ summary: 'Get my submitted reports' })
  getMyReports(@CurrentUser('id') userId: string) {
    return this.service.getMyReports(userId);
  }
}
