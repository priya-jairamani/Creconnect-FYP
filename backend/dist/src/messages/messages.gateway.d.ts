import { OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { MessagesService } from './messages.service';
export declare class MessagesGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
    private jwt;
    private config;
    private messagesService;
    server: Server;
    private readonly logger;
    private onlineUsers;
    constructor(jwt: JwtService, config: ConfigService, messagesService: MessagesService);
    afterInit(): void;
    handleConnection(client: Socket): Promise<void>;
    handleDisconnect(client: Socket): void;
    isOnline(userId: string): boolean;
    handleJoinConversation(client: Socket, body: {
        conversationId: string;
    }): Promise<void>;
    handleLeaveConversation(client: Socket, body: {
        conversationId: string;
    }): void;
    handleMessage(client: Socket, body: {
        conversationId: string;
        text: string;
        attachmentUrl?: string;
    }): Promise<{
        sender: {
            id: string;
            creatorProfile: {
                displayName: string;
                avatarUrl: string;
            };
            brandProfile: {
                companyName: string;
                logoUrl: string;
            };
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        body: string;
        isRead: boolean;
        conversationId: string;
        senderId: string;
        attachmentUrl: string | null;
        attachmentType: string | null;
    }>;
    handleTyping(client: Socket, body: {
        conversationId: string;
    }): void;
    handleStopTyping(client: Socket, body: {
        conversationId: string;
    }): void;
    handleMarkRead(client: Socket, body: {
        conversationId: string;
    }): Promise<void>;
    getOnlineUsers(): string[];
}
