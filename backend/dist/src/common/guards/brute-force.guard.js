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
exports.BruteForceGuard = void 0;
const common_1 = require("@nestjs/common");
const throttler_1 = require("@nestjs/throttler");
const redis_service_1 = require("../../redis/redis.service");
const MAX_ATTEMPTS = 5;
const WINDOW_SECONDS = 900;
let BruteForceGuard = class BruteForceGuard {
    constructor(redis) {
        this.redis = redis;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        if (request.method !== 'POST' || !request.path.endsWith('/auth/login')) {
            return true;
        }
        const ip = this.extractIp(request);
        const key = `login_fails:${ip}`;
        const raw = await this.redis.get(key);
        const attempts = raw ? parseInt(raw, 10) : 0;
        if (attempts >= MAX_ATTEMPTS) {
            throw new throttler_1.ThrottlerException(`Too many failed login attempts. Please try again in 15 minutes.`);
        }
        const newCount = attempts + 1;
        await this.redis.set(key, String(newCount), WINDOW_SECONDS);
        return true;
    }
    extractIp(req) {
        const forwarded = req.headers['x-forwarded-for'];
        if (forwarded) {
            const ips = Array.isArray(forwarded) ? forwarded[0] : forwarded;
            return ips.split(',')[0].trim();
        }
        return req.socket?.remoteAddress ?? 'unknown';
    }
};
exports.BruteForceGuard = BruteForceGuard;
exports.BruteForceGuard = BruteForceGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [redis_service_1.RedisService])
], BruteForceGuard);
//# sourceMappingURL=brute-force.guard.js.map