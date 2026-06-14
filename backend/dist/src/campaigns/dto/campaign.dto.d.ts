import { Platform, CampaignStatus, ContentType } from '@prisma/client';
export declare class CreateCampaignDto {
    title: string;
    description: string;
    niche: string;
    platforms: Platform[];
    budgetMin: number;
    budgetMax: number;
    currency?: string;
    deadline: string;
    contentType: ContentType;
    requirements?: string;
    deliverables?: string[];
    targetLocation?: string;
}
export declare class UpdateCampaignDto {
    title?: string;
    description?: string;
    niche?: string;
    status?: CampaignStatus;
    budgetMin?: number;
    budgetMax?: number;
    deadline?: string;
    requirements?: string;
    deliverables?: string[];
}
export declare class ApplyToCampaignDto {
    message?: string;
    proposedRate?: number;
}
