"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SanitizeMiddleware = void 0;
const common_1 = require("@nestjs/common");
let SanitizeMiddleware = class SanitizeMiddleware {
    use(req, _res, next) {
        if (req.body && typeof req.body === 'object') {
            req.body = this.sanitizeObject(req.body);
        }
        next();
    }
    sanitizeValue(value) {
        if (typeof value === 'string') {
            return value.replace(/<[^>]*>/g, '').trim();
        }
        if (Array.isArray(value)) {
            return value.map((item) => this.sanitizeValue(item));
        }
        if (value !== null && typeof value === 'object') {
            return this.sanitizeObject(value);
        }
        return value;
    }
    sanitizeObject(obj) {
        const result = {};
        for (const key of Object.keys(obj)) {
            result[key] = this.sanitizeValue(obj[key]);
        }
        return result;
    }
};
exports.SanitizeMiddleware = SanitizeMiddleware;
exports.SanitizeMiddleware = SanitizeMiddleware = __decorate([
    (0, common_1.Injectable)()
], SanitizeMiddleware);
//# sourceMappingURL=sanitize.middleware.js.map