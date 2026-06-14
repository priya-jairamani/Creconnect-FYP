"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../prisma/prisma.service");
const notifications_service_1 = require("../notifications/notifications.service");
const email_service_1 = require("../email/email.service");
const stripe_1 = require("stripe");
const client_1 = require("@prisma/client");
let PaymentsService = class PaymentsService {
    constructor(prisma, config, notifications, email) {
        this.prisma = prisma;
        this.config = config;
        this.notifications = notifications;
        this.email = email;
        this.stripe = new stripe_1.default(this.config.get('STRIPE_SECRET_KEY') || 'sk_test_placeholder', {
            apiVersion: '2023-08-16',
        });
    }
    async createEscrow(userId, collaborationId) {
        const brand = await this.prisma.brandProfile.findUnique({ where: { userId } });
        const collab = await this.prisma.collaboration.findUnique({
            where: { id: collaborationId },
            include: { creator: { include: { user: true } }, brand: true },
        });
        if (!collab)
            throw new common_1.NotFoundException('Collaboration not found');
        if (collab.brandId !== brand?.id)
            throw new common_1.BadRequestException('Not your collaboration');
        const paymentIntent = await this.stripe.paymentIntents.create({
            amount: collab.agreedRate * 100,
            currency: collab.currency.toLowerCase() === 'pkr' ? 'usd' : collab.currency.toLowerCase(),
            metadata: { collaborationId, brandId: brand.id, creatorId: collab.creatorId },
            description: `CreConnect Escrow — Collaboration ${collaborationId}`,
        });
        const payment = await this.prisma.escrowPayment.create({
            data: {
                collaborationId,
                stripePaymentId: paymentIntent.id,
                amount: collab.agreedRate,
                currency: collab.currency,
                status: 'PENDING',
            },
        });
        await this.prisma.transaction.create({
            data: { paymentId: payment.id, type: 'ESCROW_CREATED', amount: collab.agreedRate, currency: collab.currency },
        });
        return { payment, clientSecret: paymentIntent.client_secret };
    }
    async releasePayment(userId, paymentId) {
        const brand = await this.prisma.brandProfile.findUnique({ where: { userId } });
        const payment = await this.prisma.escrowPayment.findUnique({
            where: { id: paymentId },
            include: { collaboration: { include: { creator: { include: { user: true } } } } },
        });
        if (!payment)
            throw new common_1.NotFoundException('Payment not found');
        if (payment.collaboration.brandId !== brand?.id)
            throw new common_1.BadRequestException('Not your payment');
        if (payment.status !== 'ESCROWED')
            throw new common_1.BadRequestException('Payment not in escrowed state');
        if (payment.stripePaymentId) {
            try {
                await this.stripe.paymentIntents.capture(payment.stripePaymentId);
            }
            catch (err) {
                throw new common_1.BadRequestException(`Stripe capture failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
            }
        }
        const updated = await this.prisma.escrowPayment.update({
            where: { id: paymentId },
            data: { status: 'RELEASED', releasedAt: new Date() },
        });
        await this.prisma.creatorMetrics.update({
            where: { creatorId: payment.collaboration.creatorId },
            data: { totalEarnings: { increment: payment.amount } },
        }).catch(() => { });
        await this.prisma.transaction.create({
            data: { paymentId: payment.id, type: 'PAYMENT_RELEASED', amount: payment.amount, currency: payment.currency },
        });
        await this.notifications.create({
            userId: payment.collaboration.creator.userId,
            type: client_1.NotificationType.PAYMENT_RELEASED,
            title: 'Payment Released!',
            body: `Your payment of ${payment.currency} ${payment.amount.toLocaleString()} has been released.`,
            metadata: { paymentId, collaborationId: payment.collaborationId },
        });
        await this.email.sendPaymentReleasedEmail(payment.collaboration.creator.user.email, payment.amount, payment.currency);
        return updated;
    }
    async getTransactionHistory(userId) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        const brand = await this.prisma.brandProfile.findUnique({ where: { userId } });
        const creator = await this.prisma.creatorProfile.findUnique({ where: { userId } });
        const whereClause = brand
            ? { collaboration: { brandId: brand.id } }
            : { collaboration: { creatorId: creator?.id } };
        return this.prisma.escrowPayment.findMany({
            where: whereClause,
            include: {
                transactions: true,
                collaboration: {
                    select: {
                        id: true,
                        campaign: { select: { title: true } },
                        creator: { select: { displayName: true } },
                        brand: { select: { companyName: true } },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async handleWebhook(rawBody, signature) {
        const webhookSecret = this.config.get('STRIPE_WEBHOOK_SECRET');
        let event;
        try {
            event = this.stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
        }
        catch {
            throw new common_1.BadRequestException('Invalid webhook signature');
        }
        if (event.type === 'payment_intent.amount_capturable_updated') {
            const pi = event.data.object;
            await this.prisma.escrowPayment.updateMany({
                where: { stripePaymentId: pi.id },
                data: { status: 'ESCROWED' },
            });
        }
        return { received: true };
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        config_1.ConfigService,
        notifications_service_1.NotificationsService,
        email_service_1.EmailService])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map