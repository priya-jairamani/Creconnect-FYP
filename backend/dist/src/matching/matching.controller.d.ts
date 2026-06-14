import { MatchingService } from './matching.service';
export declare class MatchingController {
    private service;
    constructor(service: MatchingService);
    getMatchesForCampaign(campaignId: string, limit?: string): Promise<import("./matching.service").MatchResult[]>;
    getRecommended(userId: string, limit?: string): Promise<any[]>;
}
