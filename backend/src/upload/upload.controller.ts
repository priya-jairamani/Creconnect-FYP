import {
  Controller, Post, UseInterceptors, UploadedFile, UseGuards, Param, BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes } from '@nestjs/swagger';
import { UploadService } from './upload.service';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { memoryStorage } from 'multer';

@ApiTags('Upload')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Controller('upload')
export class UploadController {
  constructor(private upload: UploadService, private prisma: PrismaService) {}

  @Post('avatar')
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload creator/brand avatar' })
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } }))
  async uploadAvatar(@CurrentUser('id') userId: string, @UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file provided');
    const url = await this.upload.uploadAvatar(userId, file.buffer, file.mimetype);

    // Update profile
    await this.prisma.creatorProfile.updateMany({ where: { userId }, data: { avatarUrl: url } });
    await this.prisma.brandProfile.updateMany({ where: { userId }, data: { logoUrl: url } });

    return { url };
  }

  @Post('campaign/:campaignId/asset')
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload campaign asset' })
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } }))
  async uploadCampaignAsset(
    @CurrentUser('id') userId: string,
    @Param('campaignId') campaignId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) throw new BadRequestException('No file provided');
    const url = await this.upload.uploadCampaignAsset(campaignId, file.buffer, file.mimetype);
    return { url };
  }

  @Post('chat/:conversationId/attachment')
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload chat attachment' })
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } }))
  async uploadChatAttachment(
    @CurrentUser('id') userId: string,
    @Param('conversationId') conversationId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) throw new BadRequestException('No file provided');
    return this.upload.uploadChatAttachment(conversationId, file.buffer, file.mimetype);
  }
}
