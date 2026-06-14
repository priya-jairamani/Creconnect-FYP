import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { EmailService } from '../email/email.service';
import Stripe from 'stripe';
import { NotificationType } from '@prisma/client';

@Injectable()
export class PaymentsService {
  private stripe: Stripe;

  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
    private notifications: NotificationsService,
    private email: EmailService,
  ) {
    this.stripe = new Stripe(this.config.get('STRIPE_SECRET_KEY') || 'sk_test_placeholder', {
      apiVersion: '2023-08-16',
    });
  }

  async createEscrow(userId: string, collaborationId: string) {
    const brand = await this.prisma.brandProfile.findUnique({ where: { userId } });
    const collab = await this.prisma.collaboration.findUnique({
      where: { id: collaborationId },
      include: { creator: { include: { user: true } }, brand: true },
    });
    if (!collab) throw new NotFoundException('Collaboration not found');
    if (collab.brandId !== brand?.id) throw new BadRequestException('Not your collaboration');

    // Create Stripe PaymentIntent
    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: collab.agreedRate * 100, // in cents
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

  async releasePayment(userId: string, paymentId: string) {
    const brand = await this.prisma.brandProfile.findUnique({ where: { userId } });
    const payment = await this.prisma.escrowPayment.findUnique({
      where: { id: paymentId },
      include: { collaboration: { include: { creator: { include: { user: true } } } } },
    });
    if (!payment) throw new NotFoundException('Payment not found');
    if (payment.collaboration.brandId !== brand?.id) throw new BadRequestException('Not your payment');
    if (payment.status !== 'ESCROWED') throw new BadRequestException('Payment not in escrowed state');

    // Capture payment
    if (payment.stripePaymentId) {
      try {
        await this.stripe.paymentIntents.capture(payment.stripePaymentId);
      } catch (err) {
        throw new BadRequestException(`Stripe capture failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
      }
    }

    const updated = await this.prisma.escrowPayment.update({
      where: { id: paymentId },
      data: { status: 'RELEASED', releasedAt: new Date() },
    });

    // Update creator earnings
    await this.prisma.creatorMetrics.update({
      where: { creatorId: payment.collaboration.creatorId },
      data: { totalEarnings: { increment: payment.amount } },
    }).catch(() => {});

    await this.prisma.transaction.create({
      data: { paymentId: payment.id, type: 'PAYMENT_RELEASED', amount: payment.amount, currency: payment.currency },
    });

    // Notify creator
    await this.notifications.create({
      userId: payment.collaboration.creator.userId,
      type: NotificationType.PAYMENT_RELEASED,
      title: 'Payment Released!',
      body: `Your payment of ${payment.currency} ${payment.amount.toLocaleString()} has been released.`,
      metadata: { paymentId, collaborationId: payment.collaborationId },
    });

    await this.email.sendPaymentReleasedEmail(
      payment.collaboration.creator.user.email,
      payment.amount,
      payment.currency,
    );

    return updated;
  }

  async getTransactionHistory(userId: string) {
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

  async handleWebhook(rawBody: Buffer, signature: string) {
    const webhookSecret = this.config.get('STRIPE_WEBHOOK_SECRET');
    let event: Stripe.Event;

    try {
      event = this.stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
    } catch {
      throw new BadRequestException('Invalid webhook signature');
    }

    if (event.type === 'payment_intent.amount_capturable_updated') {
      const pi = event.data.object as Stripe.PaymentIntent;
      await this.prisma.escrowPayment.updateMany({
        where: { stripePaymentId: pi.id },
        data: { status: 'ESCROWED' },
      });
    }

    return { received: true };
  }
}
