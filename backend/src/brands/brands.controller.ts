import { Controller, Get, Patch, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { BrandsService } from './brands.service';
import { UpdateBrandProfileDto } from './dto/brand.dto';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Role } from '@prisma/client';

@ApiTags('Brands')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('brands')
export class BrandsController {
  constructor(private service: BrandsService) {}

  @Get('me')
  @Roles(Role.BRAND)
  @ApiOperation({ summary: 'Get own brand profile' })
  getProfile(@CurrentUser('id') userId: string) {
    return this.service.getProfile(userId);
  }

  @Patch('me')
  @Roles(Role.BRAND)
  @ApiOperation({ summary: 'Update brand profile' })
  updateProfile(@CurrentUser('id') userId: string, @Body() dto: UpdateBrandProfileDto) {
    return this.service.updateProfile(userId, dto);
  }

  @Get('me/stats')
  @Roles(Role.BRAND)
  @ApiOperation({ summary: 'Brand dashboard KPI stats' })
  getStats(@CurrentUser('id') userId: string) {
    return this.service.getStats(userId);
  }

  @Get('me/campaigns')
  @Roles(Role.BRAND)
  @ApiOperation({ summary: 'Get brand campaigns' })
  getCampaigns(@CurrentUser('id') userId: string, @Query() pagination: PaginationDto) {
    return this.service.getCampaigns(userId, pagination);
  }

  @Get('list')
  @Roles(Role.CREATOR)
  @ApiOperation({ summary: 'List verified brands for creators to browse' })
  listForCreators(@Query() pagination: PaginationDto) {
    return this.service.listForCreators(pagination);
  }
}
