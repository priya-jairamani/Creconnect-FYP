import { ConfigService } from '@nestjs/config';
export declare class EmailService {
    private config;
    private readonly logger;
    private transporter;
    constructor(config: ConfigService);
    private send;
    sendVerificationEmail(to: string, token: string): Promise<void>;
    sendOtpEmail(to: string, otp: string, purpose: string): Promise<void>;
    sendPasswordResetEmail(to: string, token: string): Promise<void>;
    sendCollabInviteEmail(to: string, brandName: string, campaignTitle: string): Promise<void>;
    sendPaymentReleasedEmail(to: string, amount: number, currency: string): Promise<void>;
}
