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
exports.CreatorsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const creators_service_1 = require("./creators.service");
const creator_dto_1 = require("./dto/creator.dto");
const jwt_guard_1 = require("../auth/guards/jwt.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
const pagination_dto_1 = require("../common/dto/pagination.dto");
const client_1 = require("@prisma/client");
let CreatorsController = class CreatorsController {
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
    getCollaborations(userId, pagination) {
        return this.service.getCollaborations(userId, pagination);
    }
    getOffers(userId) {
        return this.service.getOffers(userId);
    }
    addPlatform(userId, dto) {
        return this.service.addPlatform(userId, dto);
    }
    removePlatform(userId, platformId) {
        return this.service.removePlatform(userId, platformId);
    }
    getPublicProfile(username) {
        return this.service.getPublicProfile(username);
    }
};
exports.CreatorsController = CreatorsController;
__decorate([
    (0, common_1.Get)('me'),
    (0, roles_decorator_1.Roles)(client_1.Role.CREATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Get own creator profile' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CreatorsController.prototype, "getProfile", null);
__decorate([
    (0, common_1.Patch)('me'),
    (0, roles_decorator_1.Roles)(client_1.Role.CREATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Update creator profile' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, creator_dto_1.UpdateCreatorProfileDto]),
    __metadata("design:returntype", void 0)
], CreatorsController.prototype, "updateProfile", null);
__decorate([
    (0, common_1.Get)('me/stats'),
    (0, roles_decorator_1.Roles)(client_1.Role.CREATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Get creator dashboard stats' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CreatorsController.prototype, "getStats", null);
__decorate([
    (0, common_1.Get)('me/collaborations'),
    (0, roles_decorator_1.Roles)(client_1.Role.CREATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Get creator collaborations' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('id')),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", void 0)
], CreatorsController.prototype, "getCollaborations", null);
__decorate([
    (0, common_1.Get)('me/offers'),
    (0, roles_decorator_1.Roles)(client_1.Role.CREATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Get campaign applications / offers' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CreatorsController.prototype, "getOffers", null);
__decorate([
    (0, common_1.Post)('me/platforms'),
    (0, roles_decorator_1.Roles)(client_1.Role.CREATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Add social platform' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, creator_dto_1.AddPlatformDto]),
    __metadata("design:returntype", void 0)
], CreatorsController.prototype, "addPlatform", null);
__decorate([
    (0, common_1.Delete)('me/platforms/:id'),
    (0, roles_decorator_1.Roles)(client_1.Role.CREATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Remove social platform' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('id')),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], CreatorsController.prototype, "removePlatform", null);
__decorate([
    (0, common_1.Get)(':username'),
    (0, swagger_1.ApiOperation)({ summary: 'Get public creator profile by username' }),
    __param(0, (0, common_1.Param)('username')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CreatorsController.prototype, "getPublicProfile", null);
exports.CreatorsController = CreatorsController = __decorate([
    (0, swagger_1.ApiTags)('Creators'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('creators'),
    __metadata("design:paramtypes", [creators_service_1.CreatorsService])
], CreatorsController);
//# sourceMappingURL=creators.controller.js.map