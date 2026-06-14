import { Platform } from '@prisma/client';
export declare class UpdateCreatorProfileDto {
    displayName?: string;
    username?: string;
    bio?: string;
    niche?: string;
    location?: string;
    websiteUrl?: string;
}
export declare class AddPlatformDto {
    platform: Platform;
    handle: string;
    url: string;
    followerCount?: number;
    engagementRate?: number;
}
