import {
  Injectable,
  CanActivate,
  ExecutionContext,
} from '@nestjs/common';
import { ThrottlerException } from '@nestjs/throttler';
import { Request } from 'express';
import { RedisService } from '../../redis/redis.service';

const MAX_ATTEMPTS = 5;
const WINDOW_SECONDS = 900; // 15 minutes

@Injectable()
export class BruteForceGuard implements CanActivate {
  constructor(private readonly redis: RedisService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();

    // Only guard POST /auth/login
    if (request.method !== 'POST' || !request.path.endsWith('/auth/login')) {
      return true;
    }

    const ip = this.extractIp(request);
    const key = `login_fails:${ip}`;

    const raw = await this.redis.get(key);
    const attempts = raw ? parseInt(raw, 10) : 0;

    if (attempts >= MAX_ATTEMPTS) {
      throw new ThrottlerException(
        `Too many failed login attempts. Please try again in 15 minutes.`,
      );
    }

    // Increment attempt count and refresh TTL
    const newCount = attempts + 1;
    await this.redis.set(key, String(newCount), WINDOW_SECONDS);

    return true;
  }

  private extractIp(req: Request): string {
    const forwarded = req.headers['x-forwarded-for'];
    if (forwarded) {
      const ips = Array.isArray(forwarded) ? forwarded[0] : forwarded;
      return ips.split(',')[0].trim();
    }
    return req.socket?.remoteAddress ?? 'unknown';
  }
}
