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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BrandsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const brands_service_1 = require("./brands.service");
const brand_dto_1 = require("./dto/brand.dto");
const jwt_guard_1 = require("../auth/guards/jwt.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
const pagination_dto_1 = require("../common/dto/pagination.dto");
const client_1 = require("@prisma/client");
let BrandsController = class BrandsController {
    constructor(service) {
        this.service = service;
    }
    getProfile(userId) {
        return this.service.getProfile(userId);
    }
    updateProfile(userId, dto) {
        return this.service.updateProfile(userId, dto);
    }
    getStats(userId) {
        return this.service.getStats(userId);
    }
    getCampaigns(userId, pagination) {
        return this.service.getCampaigns(userId, pagination);
    }
    listForCreators(pagination) {
        return this.service.listForCreators(pagination);
    }
};
exports.BrandsController = BrandsController;
__decorate([
    (0, common_1.Get)('me'),
    (0, roles_decorator_1.Roles)(client_1.Role.BRAND),
    (0, swagger_1.ApiOperation)({ summary: 'Get own brand profile' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BrandsController.prototype, "getProfile", null);
__decorate([
    (0, common_1.Patch)('me'),
    (0, roles_decorator_1.Roles)(client_1.Role.BRAND),
    (0, swagger_1.ApiOperation)({ summary: 'Update brand profile' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, brand_dto_1.UpdateBrandProfileDto]),
    __metadata("design:returntype", void 0)
], BrandsController.prototype, "updateProfile", null);
__decorate([
    (0, common_1.Get)('me/stats'),
    (0, roles_decorator_1.Roles)(client_1.Role.BRAND),
    (0, swagger_1.ApiOperation)({ summary: 'Brand dashboard KPI stats' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], BrandsController.prototype, "getStats", null);
__decorate([
    (0, common_1.Get)('me/campaigns'),
    (0, roles_decorator_1.Roles)(client_1.Role.BRAND),
    (0, swagger_1.ApiOperation)({ summary: 'Get brand campaigns' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('id')),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", void 0)
], BrandsController.prototype, "getCampaigns", null);
__decorate([
    (0, common_1.Get)('list'),
    (0, roles_decorator_1.Roles)(client_1.Role.CREATOR),
    (0, swagger_1.ApiOperation)({ summary: 'List verified brands for creators to browse' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", void 0)
], BrandsController.prototype, "listForCreators", null);
exports.BrandsController = BrandsController = __decorate([
    (0, swagger_1.ApiTags)('Brands'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('brands'),
    __metadata("design:paramtypes", [brands_service_1.BrandsService])
], BrandsController);
//# sourceMappingURL=brands.controller.js.map