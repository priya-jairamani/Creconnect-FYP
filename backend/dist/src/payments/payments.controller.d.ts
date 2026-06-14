import { RawBodyRequest } from '@nestjs/common';
import { Request } from 'express';
import { PaymentsService } from './payments.service';
export declare class PaymentsController {
    private service;
    constructor(service: PaymentsService);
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
    getHistory(userId: string): Promise<({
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
    handleWebhook(req: RawBodyRequest<Request>, sig: string): Promise<{
        received: boolean;
    }>;
}
