import { CollaborationStatus, ContentType, Platform } from '@prisma/client';
export declare class UpdateStatusDto {
    status: CollaborationStatus;
}
export declare class CreateMilestoneDto {
    title: string;
    description?: string;
    dueDate: string;
    amount: number;
}
export declare class SubmitContentDto {
    url?: string;
    type: ContentType;
    platform: Platform;
    caption?: string;
}
