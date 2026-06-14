import { Controller, Get, Patch, Post, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { CreatorsService } from './creators.service';
import { UpdateCreatorProfileDto, AddPlatformDto } from './dto/creator.dto';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Role } from '@prisma/client';

@ApiTags('Creators')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Controller('creators')
export class CreatorsController {
  constructor(private service: CreatorsService) {}

  @Get('me')
  @Roles(Role.CREATOR)
  @ApiOperation({ summary: 'Get own creator profile' })
  getProfile(@CurrentUser('id') userId: string) {
    return this.service.getProfile(userId);
  }

  @Patch('me')
  @Roles(Role.CREATOR)
  @ApiOperation({ summary: 'Update creator profile' })
  updateProfile(@CurrentUser('id') userId: string, @Body() dto: UpdateCreatorProfileDto) {
    return this.service.updateProfile(userId, dto);
  }

  @Get('me/stats')
  @Roles(Role.CREATOR)
  @ApiOperation({ summary: 'Get creator dashboard stats' })
  getStats(@CurrentUser('id') userId: string) {
    return this.service.getStats(userId);
  }

  @Get('me/collaborations')
  @Roles(Role.CREATOR)
  @ApiOperation({ summary: 'Get creator collaborations' })
  getCollaborations(@CurrentUser('id') userId: string, @Query() pagination: PaginationDto) {
    return this.service.getCollaborations(userId, pagination);
  }

  @Get('me/offers')
  @Roles(Role.CREATOR)
  @ApiOperation({ summary: 'Get campaign applications / offers' })
  getOffers(@CurrentUser('id') userId: string) {
    return this.service.getOffers(userId);
  }

  @Post('me/platforms')
  @Roles(Role.CREATOR)
  @ApiOperation({ summary: 'Add social platform' })
  addPlatform(@CurrentUser('id') userId: string, @Body() dto: AddPlatformDto) {
    return this.service.addPlatform(userId, dto);
  }

  @Delete('me/platforms/:id')
  @Roles(Role.CREATOR)
  @ApiOperation({ summary: 'Remove social platform' })
  removePlatform(@CurrentUser('id') userId: string, @Param('id') platformId: string) {
    return this.service.removePlatform(userId, platformId);
  }

  @Get(':username')
  @ApiOperation({ summary: 'Get public creator profile by username' })
  getPublicProfile(@Param('username') username: string) {
    return this.service.getPublicProfile(username);
  }
}
