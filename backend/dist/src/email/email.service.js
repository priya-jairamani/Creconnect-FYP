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
var EmailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const nodemailer = require("nodemailer");
let EmailService = EmailService_1 = class EmailService {
    constructor(config) {
        this.config = config;
        this.logger = new common_1.Logger(EmailService_1.name);
        this.transporter = nodemailer.createTransport({
            host: this.config.get('SMTP_HOST'),
            port: this.config.get('SMTP_PORT', 587),
            secure: false,
            auth: {
                user: this.config.get('SMTP_USER'),
                pass: this.config.get('SMTP_PASS'),
            },
        });
    }
    async send(to, subject, html) {
        try {
            await this.transporter.sendMail({
                from: this.config.get('SMTP_FROM', 'CreConnect <noreply@creconnect.com>'),
                to,
                subject,
                html,
            });
        }
        catch (err) {
            this.logger.error(`Failed to send email to ${to}: ${err.message}`);
        }
    }
    async sendVerificationEmail(to, token) {
        const url = `${this.config.get('FRONTEND_URL')}/verify-email?token=${token}`;
        await this.send(to, 'Verify your CreConnect account', `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
        <h2 style="color:#6d5cff">Welcome to CreConnect!</h2>
        <p>Please verify your email address by clicking the link below:</p>
        <a href="${url}" style="background:#6d5cff;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block">
          Verify Email
        </a>
        <p style="color:#888;margin-top:24px">This link expires in 24 hours.</p>
      </div>
    `);
    }
    async sendOtpEmail(to, otp, purpose) {
        await this.send(to, `Your CreConnect OTP — ${otp}`, `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
        <h2 style="color:#6d5cff">Your One-Time Password</h2>
        <p>Use the code below to ${purpose}:</p>
        <div style="font-size:36px;font-weight:bold;letter-spacing:12px;color:#6d5cff;text-align:center;padding:24px;background:#f5f5ff;border-radius:12px;margin:24px 0">
          ${otp}
        </div>
        <p style="color:#888">This code expires in 10 minutes. Do not share it with anyone.</p>
      </div>
    `);
    }
    async sendPasswordResetEmail(to, token) {
        const url = `${this.config.get('FRONTEND_URL')}/reset-password?token=${token}`;
        await this.send(to, 'Reset your CreConnect password', `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
        <h2 style="color:#6d5cff">Password Reset Request</h2>
        <p>Click the link below to reset your password:</p>
        <a href="${url}" style="background:#6d5cff;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block">
          Reset Password
        </a>
        <p style="color:#888;margin-top:24px">This link expires in 1 hour. If you didn't request this, ignore this email.</p>
      </div>
    `);
    }
    async sendCollabInviteEmail(to, brandName, campaignTitle) {
        await this.send(to, `${brandName} invited you to collaborate on CreConnect`, `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
        <h2 style="color:#6d5cff">New Collaboration Invite!</h2>
        <p><strong>${brandName}</strong> has invited you to collaborate on:</p>
        <h3>${campaignTitle}</h3>
        <a href="${this.config.get('FRONTEND_URL')}/creator/collaborations" style="background:#6d5cff;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block">
          View Invite
        </a>
      </div>
    `);
    }
    async sendPaymentReleasedEmail(to, amount, currency) {
        await this.send(to, 'Payment Released — CreConnect', `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
        <h2 style="color:#16b364">Payment Released!</h2>
        <p>Your escrow payment of <strong>${currency.toUpperCase()} ${amount.toLocaleString()}</strong> has been released to your account.</p>
        <a href="${this.config.get('FRONTEND_URL')}/creator/dashboard" style="background:#6d5cff;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block">
          View Dashboard
        </a>
      </div>
    `);
    }
};
exports.EmailService = EmailService;
exports.EmailService = EmailService = EmailService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], EmailService);
//# sourceMappingURL=email.service.js.map