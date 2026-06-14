import { ConfigService } from '@nestjs/config';
import { UploadApiResponse } from 'cloudinary';
export declare class UploadService {
    private config;
    constructor(config: ConfigService);
    uploadBuffer(buffer: Buffer, folder: string, resourceType?: 'image' | 'video' | 'raw'): Promise<UploadApiResponse>;
    uploadAvatar(userId: string, buffer: Buffer, mimetype: string): Promise<string>;
    uploadLogo(brandId: string, buffer: Buffer, mimetype: string): Promise<string>;
    uploadCampaignAsset(campaignId: string, buffer: Buffer, mimetype: string): Promise<string>;
    uploadChatAttachment(conversationId: string, buffer: Buffer, mimetype: string): Promise<{
        url: string;
        type: string;
    }>;
    deleteFile(publicId: string): Promise<void>;
}
