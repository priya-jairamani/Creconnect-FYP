"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const throttler_1 = require("@nestjs/throttler");
const core_1 = require("@nestjs/core");
const prisma_module_1 = require("./prisma/prisma.module");
const redis_module_1 = require("./redis/redis.module");
const email_module_1 = require("./email/email.module");
const auth_module_1 = require("./auth/auth.module");
const creators_module_1 = require("./creators/creators.module");
const brands_module_1 = require("./brands/brands.module");
const campaigns_module_1 = require("./campaigns/campaigns.module");
const messages_module_1 = require("./messages/messages.module");
const notifications_module_1 = require("./notifications/notifications.module");
const reviews_module_1 = require("./reviews/reviews.module");
const payments_module_1 = require("./payments/payments.module");
const analytics_module_1 = require("./analytics/analytics.module");
const search_module_1 = require("./search/search.module");
const matching_module_1 = require("./matching/matching.module");
const upload_module_1 = require("./upload/upload.module");
const admin_module_1 = require("./admin/admin.module");
const reports_module_1 = require("./reports/reports.module");
const collaborations_module_1 = require("./collaborations/collaborations.module");
const health_module_1 = require("./common/health/health.module");
const logger_module_1 = require("./common/logger/logger.module");
const http_exception_filter_1 = require("./common/filters/http-exception.filter");
const response_interceptor_1 = require("./common/interceptors/response.interceptor");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),
            throttler_1.ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
            prisma_module_1.PrismaModule,
            redis_module_1.RedisModule,
            email_module_1.EmailModule,
            auth_module_1.AuthModule,
            creators_module_1.CreatorsModule,
            brands_module_1.BrandsModule,
            campaigns_module_1.CampaignsModule,
            messages_module_1.MessagesModule,
            notifications_module_1.NotificationsModule,
            reviews_module_1.ReviewsModule,
            payments_module_1.PaymentsModule,
            analytics_module_1.AnalyticsModule,
            search_module_1.SearchModule,
            matching_module_1.MatchingModule,
            upload_module_1.UploadModule,
            admin_module_1.AdminModule,
            reports_module_1.ReportsModule,
            collaborations_module_1.CollaborationsModule,
            health_module_1.HealthModule,
            logger_module_1.LoggerModule,
        ],
        providers: [
            { provide: core_1.APP_FILTER, useClass: http_exception_filter_1.AllExceptionsFilter },
            { provide: core_1.APP_INTERCEPTOR, useClass: response_interceptor_1.ResponseInterceptor },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map