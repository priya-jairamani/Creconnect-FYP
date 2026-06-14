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
exports.SearchController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const search_service_1 = require("./search.service");
const jwt_guard_1 = require("../auth/guards/jwt.guard");
const pagination_dto_1 = require("../common/dto/pagination.dto");
let SearchController = class SearchController {
    constructor(service) {
        this.service = service;
    }
    searchCreators(query) {
        return this.service.searchCreators({
            query: query.query,
            niche: query.niche,
            location: query.location,
            minFollowers: query.minFollowers ? Number(query.minFollowers) : undefined,
            maxFollowers: query.maxFollowers ? Number(query.maxFollowers) : undefined,
            minEngagement: query.minEngagement ? Number(query.minEngagement) : undefined,
            minRating: query.minRating ? Number(query.minRating) : undefined,
            isVerified: query.isVerified === 'true' ? true : query.isVerified === 'false' ? false : undefined,
            platforms: query.platforms ? (Array.isArray(query.platforms) ? query.platforms : [query.platforms]) : undefined,
            page: query.page ? Number(query.page) : 1,
            limit: query.limit ? Number(query.limit) : 20,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
        });
    }
    searchBrands(query) {
        return this.service.searchBrands({
            query: query.query,
            industry: query.industry,
            location: query.location,
            minBudget: query.minBudget ? Number(query.minBudget) : undefined,
            maxBudget: query.maxBudget ? Number(query.maxBudget) : undefined,
            isVerified: query.isVerified === 'true',
            page: query.page ? Number(query.page) : 1,
            limit: query.limit ? Number(query.limit) : 20,
        });
    }
    searchCampaigns(query, pagination) {
        return this.service.searchCampaigns(query.q, { niche: query.niche, budgetMin: query.budgetMin, budgetMax: query.budgetMax }, pagination);
    }
};
exports.SearchController = SearchController;
__decorate([
    (0, common_1.Get)('creators'),
    (0, swagger_1.ApiOperation)({ summary: 'Full-text search creators with filters' }),
    (0, swagger_1.ApiQuery)({ name: 'query', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'niche', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'location', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'minFollowers', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'maxFollowers', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'minEngagement', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'isVerified', required: false, type: Boolean }),
    (0, swagger_1.ApiQuery)({ name: 'platforms', required: false, isArray: true }),
    (0, swagger_1.ApiQuery)({ name: 'sortBy', required: false, enum: ['rating', 'followers', 'engagement'] }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SearchController.prototype, "searchCreators", null);
__decorate([
    (0, common_1.Get)('brands'),
    (0, swagger_1.ApiOperation)({ summary: 'Full-text search brands with filters' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SearchController.prototype, "searchBrands", null);
__decorate([
    (0, common_1.Get)('campaigns'),
    (0, swagger_1.ApiOperation)({ summary: 'Full-text search campaigns with filters' }),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, pagination_dto_1.PaginationDto]),
    __metadata("design:returntype", void 0)
], SearchController.prototype, "searchCampaigns", null);
exports.SearchController = SearchController = __decorate([
    (0, swagger_1.ApiTags)('Search'),
    (0, common_1.SetMetadata)(jwt_guard_1.IS_PUBLIC_KEY, true),
    (0, common_1.Controller)('search'),
    __metadata("design:paramtypes", [search_service_1.SearchService])
], SearchController);
//# sourceMappingURL=search.controller.js.map