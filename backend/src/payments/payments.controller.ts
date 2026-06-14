import { Controller, Get, Post, Body, Param, Headers, RawBodyRequest, Req, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Request } from 'express';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '@prisma/client';
import { SetMetadata } from '@nestjs/common';

const Public = () => SetMetadata('isPublic', true);

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private service: PaymentsService) {}

  @Post('escrow/:collaborationId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.BRAND)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create escrow payment for collaboration' })
  createEscrow(@CurrentUser('id') userId: string, @Param('collaborationId') collaborationId: string) {
    return this.service.createEscrow(userId, collaborationId);
  }

  @Post('release/:paymentId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.BRAND)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Release escrowed payment to creator' })
  releasePayment(@CurrentUser('id') userId: string, @Param('paymentId') paymentId: string) {
    return this.service.releasePayment(userId, paymentId);
  }

  @Get('history')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get payment transaction history' })
  getHistory(@CurrentUser('id') userId: string) {
    return this.service.getTransactionHistory(userId);
  }

  @Public()
  @Post('webhook')
  @ApiOperation({ summary: 'Stripe webhook endpoint' })
  handleWebhook(@Req() req: RawBodyRequest<Request>, @Headers('stripe-signature') sig: string) {
    return this.service.handleWebhook(req.rawBody, sig);
  }
}
