import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
interface ServiceHealth {
    status: 'up' | 'down';
    latencyMs?: number;
    error?: string;
}
interface HealthResponse {
    status: 'ok' | 'degraded';
    uptime: number;
    timestamp: string;
    services: {
        database: ServiceHealth;
        redis: ServiceHealth;
    };
}
export declare class HealthController {
    private readonly prisma;
    private readonly redis;
    constructor(prisma: PrismaService, redis: RedisService);
    check(): Promise<HealthResponse>;
    private checkDatabase;
    private checkRedis;
}
export {};
