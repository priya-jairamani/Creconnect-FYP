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
var MessagesGateway_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessagesGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const common_1 = require("@nestjs/common");
const messages_service_1 = require("./messages.service");
let MessagesGateway = MessagesGateway_1 = class MessagesGateway {
    constructor(jwt, config, messagesService) {
        this.jwt = jwt;
        this.config = config;
        this.messagesService = messagesService;
        this.logger = new common_1.Logger(MessagesGateway_1.name);
        this.onlineUsers = new Map();
    }
    afterInit() {
        this.logger.log('Chat gateway initialized');
    }
    async handleConnection(client) {
        try {
            const token = client.handshake.auth?.token || client.handshake.headers?.authorization?.replace('Bearer ', '');
            const payload = this.jwt.verify(token, { secret: this.config.get('JWT_ACCESS_SECRET') });
            client.data.userId = payload.sub;
            if (!this.onlineUsers.has(payload.sub))
                this.onlineUsers.set(payload.sub, new Set());
            this.onlineUsers.get(payload.sub).add(client.id);
            client.join(`user:${payload.sub}`);
            this.server.emit('user-online', { userId: payload.sub });
            this.logger.log(`User ${payload.sub} connected to chat`);
        }
        catch {
            client.disconnect(true);
        }
    }
    handleDisconnect(client) {
        const userId = client.data.userId;
        if (userId) {
            this.onlineUsers.get(userId)?.delete(client.id);
            if (this.onlineUsers.get(userId)?.size === 0) {
                this.onlineUsers.delete(userId);
                this.server.emit('user-offline', { userId });
            }
        }
    }
    isOnline(userId) {
        return this.onlineUsers.has(userId) && this.onlineUsers.get(userId).size > 0;
    }
    async handleJoinConversation(client, body) {
        client.join(`conv:${body.conversationId}`);
        client.emit('joined-conversation', { conversationId: body.conversationId });
    }
    handleLeaveConversation(client, body) {
        client.leave(`conv:${body.conversationId}`);
    }
    async handleMessage(client, body) {
        const userId = client.data.userId;
        const message = await this.messagesService.sendMessage(userId, body.conversationId, body.text, body.attachmentUrl);
        this.server.to(`conv:${body.conversationId}`).emit('new-message', message);
        const conv = await this.messagesService.getConversationMembers(body.conversationId);
        for (const member of conv) {
            if (member.userId !== userId && !this.isOnline(member.userId)) {
                this.server.to(`user:${member.userId}`).emit('new-message-notification', {
                    conversationId: body.conversationId,
                    senderName: message.sender?.creatorProfile?.displayName || message.sender?.brandProfile?.companyName || 'Someone',
                    preview: body.text.slice(0, 80),
                });
            }
        }
        return message;
    }
    handleTyping(client, body) {
        client.to(`conv:${body.conversationId}`).emit('user-typing', { userId: client.data.userId });
    }
    handleStopTyping(client, body) {
        client.to(`conv:${body.conversationId}`).emit('user-stop-typing', { userId: client.data.userId });
    }
    async handleMarkRead(client, body) {
        await this.messagesService.markConversationRead(client.data.userId, body.conversationId);
        client.to(`conv:${body.conversationId}`).emit('messages-read', { userId: client.data.userId });
    }
    getOnlineUsers() {
        return Array.from(this.onlineUsers.keys());
    }
};
exports.MessagesGateway = MessagesGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], MessagesGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('join-conversation'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], MessagesGateway.prototype, "handleJoinConversation", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('leave-conversation'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], MessagesGateway.prototype, "handleLeaveConversation", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('send-message'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], MessagesGateway.prototype, "handleMessage", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('typing'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], MessagesGateway.prototype, "handleTyping", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('stop-typing'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], MessagesGateway.prototype, "handleStopTyping", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('mark-read'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], MessagesGateway.prototype, "handleMarkRead", null);
exports.MessagesGateway = MessagesGateway = MessagesGateway_1 = __decorate([
    (0, websockets_1.WebSocketGateway)({ namespace: '/chat', cors: { origin: '*' } }),
    __metadata("design:paramtypes", [jwt_1.JwtService,
        config_1.ConfigService,
        messages_service_1.MessagesService])
], MessagesGateway);
//# sourceMappingURL=messages.gateway.js.map