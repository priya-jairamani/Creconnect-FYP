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
exports.CollaborationsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const client_1 = require("@prisma/client");
const collaborations_service_1 = require("./collaborations.service");
const collaboration_dto_1 = require("./dto/collaboration.dto");
const jwt_guard_1 = require("../auth/guards/jwt.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
let CollaborationsController = class CollaborationsController {
    constructor(service) {
        this.service = service;
    }
    findAll(userId) {
        return this.service.findAll(userId);
    }
    findOne(id, userId) {
        return this.service.findOne(id, userId);
    }
    updateStatus(id, userId, dto) {
        return this.service.updateStatus(id, userId, dto.status);
    }
    createMilestone(collaborationId, userId, dto) {
        return this.service.createMilestone(collaborationId, userId, dto);
    }
    completeMilestone(collaborationId, milestoneId, userId) {
        return this.service.completeMilestone(collaborationId, milestoneId, userId);
    }
    submitContent(collaborationId, userId, dto) {
        return this.service.submitContent(collaborationId, userId, dto);
    }
};
exports.CollaborationsController = CollaborationsController;
__decorate([
    (0, common_1.Get)(),
    (0, common_1.UseGuards)(jwt_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Get all collaborations for the current user' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CollaborationsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Get collaboration details by ID' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], CollaborationsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id/status'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Update collaboration status' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, collaboration_dto_1.UpdateStatusDto]),
    __metadata("design:returntype", void 0)
], CollaborationsController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Post)(':id/milestones'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.Role.BRAND),
    (0, swagger_1.ApiOperation)({ summary: 'Create a milestone (brand only)' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, collaboration_dto_1.CreateMilestoneDto]),
    __metadata("design:returntype", void 0)
], CollaborationsController.prototype, "createMilestone", null);
__decorate([
    (0, common_1.Patch)(':id/milestones/:milestoneId/complete'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiOperation)({ summary: 'Mark a milestone as complete' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('milestoneId')),
    __param(2, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], CollaborationsController.prototype, "completeMilestone", null);
__decorate([
    (0, common_1.Post)(':id/content'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(client_1.Role.CREATOR),
    (0, swagger_1.ApiOperation)({ summary: 'Submit a content item (creator only)' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, collaboration_dto_1.SubmitContentDto]),
    __metadata("design:returntype", void 0)
], CollaborationsController.prototype, "submitContent", null);
exports.CollaborationsController = CollaborationsController = __decorate([
    (0, swagger_1.ApiTags)('Collaborations'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('collaborations'),
    __metadata("design:paramtypes", [collaborations_service_1.CollaborationsService])
], CollaborationsController);
//# sourceMappingURL=collaborations.controller.js.map