import { OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { NotificationsService } from './notifications.service';
export declare class NotificationsGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
    private jwt;
    private config;
    private notifService;
    server: Server;
    private readonly logger;
    private userSocketMap;
    constructor(jwt: JwtService, config: ConfigService, notifService: NotificationsService);
    afterInit(): void;
    handleConnection(client: Socket): Promise<void>;
    handleDisconnect(client: Socket): void;
    sendToUser(userId: string, event: string, data: any): void;
    broadcast(event: string, data: any): void;
    handleMarkRead(client: Socket, body: {
        notificationId: string;
    }): Promise<void>;
}
