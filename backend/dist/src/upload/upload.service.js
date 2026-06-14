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
exports.UploadService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const cloudinary_1 = require("cloudinary");
let UploadService = class UploadService {
    constructor(config) {
        this.config = config;
        cloudinary_1.v2.config({
            cloud_name: this.config.get('CLOUDINARY_CLOUD_NAME'),
            api_key: this.config.get('CLOUDINARY_API_KEY'),
            api_secret: this.config.get('CLOUDINARY_API_SECRET'),
        });
    }
    async uploadBuffer(buffer, folder, resourceType = 'image') {
        return new Promise((resolve, reject) => {
            cloudinary_1.v2.uploader.upload_stream({ folder: `creconnect/${folder}`, resource_type: resourceType }, (error, result) => {
                if (error)
                    reject(error);
                else
                    resolve(result);
            }).end(buffer);
        });
    }
    async uploadAvatar(userId, buffer, mimetype) {
        if (!mimetype.startsWith('image/'))
            throw new common_1.BadRequestException('Only images are allowed for avatars');
        const result = await this.uploadBuffer(buffer, `avatars/${userId}`);
        return result.secure_url;
    }
    async uploadLogo(brandId, buffer, mimetype) {
        if (!mimetype.startsWith('image/'))
            throw new common_1.BadRequestException('Only images are allowed for logos');
        const result = await this.uploadBuffer(buffer, `logos/${brandId}`);
        return result.secure_url;
    }
    async uploadCampaignAsset(campaignId, buffer, mimetype) {
        const resourceType = mimetype.startsWith('video/') ? 'video' : 'image';
        const result = await this.uploadBuffer(buffer, `campaigns/${campaignId}`, resourceType);
        return result.secure_url;
    }
    async uploadChatAttachment(conversationId, buffer, mimetype) {
        const resourceType = mimetype.startsWith('video/') ? 'video' : mimetype.startsWith('image/') ? 'image' : 'raw';
        const result = await this.uploadBuffer(buffer, `chat/${conversationId}`, resourceType);
        return { url: result.secure_url, type: mimetype };
    }
    async deleteFile(publicId) {
        await cloudinary_1.v2.uploader.destroy(publicId);
    }
};
exports.UploadService = UploadService;
exports.UploadService = UploadService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], UploadService);
//# sourceMappingURL=upload.service.js.map