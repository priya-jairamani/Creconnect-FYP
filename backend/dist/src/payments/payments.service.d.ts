import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { EmailService } from '../email/email.service';
export declare class PaymentsService {
    private prisma;
    private config;
    private notifications;
    private email;
    private stripe;
    constructor(prisma: PrismaService, config: ConfigService, notifications: NotificationsService, email: EmailService);
    createEscrow(userId: string, collaborationId: string): Promise<{
        payment: {
            id: string;
            status: import(".prisma/client").$Enums.PaymentStatus;
            createdAt: Date;
            updatedAt: Date;
            currency: string;
            collaborationId: string;
            stripePaymentId: string | null;
            amount: number;
            releasedAt: Date | null;
            refundedAt: Date | null;
        };
        clientSecret: string;
    }>;
    releasePayment(userId: string, paymentId: string): Promise<{
        id: string;
        status: import(".prisma/client").$Enums.PaymentStatus;
        createdAt: Date;
        updatedAt: Date;
        currency: string;
        collaborationId: string;
        stripePaymentId: string | null;
        amount: number;
        releasedAt: Date | null;
        refundedAt: Date | null;
    }>;
    getTransactionHistory(userId: string): Promise<({
        collaboration: {
            id: string;
            brand: {
                companyName: string;
            };
            creator: {
                displayName: string;
            };
            campaign: {
                title: string;
            };
        };
        transactions: {
            id: string;
            createdAt: Date;
            currency: string;
            type: string;
            amount: number;
            metadata: import("@prisma/client/runtime/library").JsonValue | null;
            paymentId: string;
        }[];
    } & {
        id: string;
        status: import(".prisma/client").$Enums.PaymentStatus;
        createdAt: Date;
        updatedAt: Date;
        currency: string;
        collaborationId: string;
        stripePaymentId: string | null;
        amount: number;
        releasedAt: Date | null;
        refundedAt: Date | null;
    })[]>;
    handleWebhook(rawBody: Buffer, signature: string): Promise<{
        received: boolean;
    }>;
}
