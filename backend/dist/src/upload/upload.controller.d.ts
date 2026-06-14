import { UploadService } from './upload.service';
import { PrismaService } from '../prisma/prisma.service';
export declare class UploadController {
    private upload;
    private prisma;
    constructor(upload: UploadService, prisma: PrismaService);
    uploadAvatar(userId: string, file: Express.Multer.File): Promise<{
        url: string;
    }>;
    uploadCampaignAsset(userId: string, campaignId: string, file: Express.Multer.File): Promise<{
        url: string;
    }>;
    uploadChatAttachment(userId: string, conversationId: string, file: Express.Multer.File): Promise<{
        url: string;
        type: string;
    }>;
}
