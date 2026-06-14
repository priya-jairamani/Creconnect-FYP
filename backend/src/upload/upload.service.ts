import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';

@Injectable()
export class UploadService {
  constructor(private config: ConfigService) {
    cloudinary.config({
      cloud_name: this.config.get('CLOUDINARY_CLOUD_NAME'),
      api_key: this.config.get('CLOUDINARY_API_KEY'),
      api_secret: this.config.get('CLOUDINARY_API_SECRET'),
    });
  }

  async uploadBuffer(buffer: Buffer, folder: string, resourceType: 'image' | 'video' | 'raw' = 'image'): Promise<UploadApiResponse> {
    return new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        { folder: `creconnect/${folder}`, resource_type: resourceType },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        },
      ).end(buffer);
    });
  }

  async uploadAvatar(userId: string, buffer: Buffer, mimetype: string): Promise<string> {
    if (!mimetype.startsWith('image/')) throw new BadRequestException('Only images are allowed for avatars');
    const result = await this.uploadBuffer(buffer, `avatars/${userId}`);
    return result.secure_url;
  }

  async uploadLogo(brandId: string, buffer: Buffer, mimetype: string): Promise<string> {
    if (!mimetype.startsWith('image/')) throw new BadRequestException('Only images are allowed for logos');
    const result = await this.uploadBuffer(buffer, `logos/${brandId}`);
    return result.secure_url;
  }

  async uploadCampaignAsset(campaignId: string, buffer: Buffer, mimetype: string): Promise<string> {
    const resourceType = mimetype.startsWith('video/') ? 'video' : 'image';
    const result = await this.uploadBuffer(buffer, `campaigns/${campaignId}`, resourceType);
    return result.secure_url;
  }

  async uploadChatAttachment(conversationId: string, buffer: Buffer, mimetype: string): Promise<{ url: string; type: string }> {
    const resourceType = mimetype.startsWith('video/') ? 'video' : mimetype.startsWith('image/') ? 'image' : 'raw';
    const result = await this.uploadBuffer(buffer, `chat/${conversationId}`, resourceType);
    return { url: result.secure_url, type: mimetype };
  }

  async deleteFile(publicId: string): Promise<void> {
    await cloudinary.uploader.destroy(publicId);
  }
}
