import {
  WebSocketGateway, WebSocketServer, OnGatewayConnection, OnGatewayDisconnect,
  OnGatewayInit, SubscribeMessage, MessageBody, ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';
import { MessagesService } from './messages.service';

@WebSocketGateway({ namespace: '/chat', cors: { origin: '*' } })
export class MessagesGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private readonly logger = new Logger(MessagesGateway.name);
  private onlineUsers = new Map<string, Set<string>>(); // userId → socketIds

  constructor(
    private jwt: JwtService,
    private config: ConfigService,
    private messagesService: MessagesService,
  ) {}

  afterInit() {
    this.logger.log('Chat gateway initialized');
  }

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth?.token || client.handshake.headers?.authorization?.replace('Bearer ', '');
      const payload = this.jwt.verify(token, { secret: this.config.get('JWT_ACCESS_SECRET') });
      client.data.userId = payload.sub;

      if (!this.onlineUsers.has(payload.sub)) this.onlineUsers.set(payload.sub, new Set());
      this.onlineUsers.get(payload.sub).add(client.id);

      // Join user room
      client.join(`user:${payload.sub}`);

      // Broadcast online status to all
      this.server.emit('user-online', { userId: payload.sub });
      this.logger.log(`User ${payload.sub} connected to chat`);
    } catch {
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client.data.userId;
    if (userId) {
      this.onlineUsers.get(userId)?.delete(client.id);
      if (this.onlineUsers.get(userId)?.size === 0) {
        this.onlineUsers.delete(userId);
        this.server.emit('user-offline', { userId });
      }
    }
  }

  isOnline(userId: string): boolean {
    return this.onlineUsers.has(userId) && this.onlineUsers.get(userId).size > 0;
  }

  @SubscribeMessage('join-conversation')
  async handleJoinConversation(@ConnectedSocket() client: Socket, @MessageBody() body: { conversationId: string }) {
    client.join(`conv:${body.conversationId}`);
    client.emit('joined-conversation', { conversationId: body.conversationId });
  }

  @SubscribeMessage('leave-conversation')
  handleLeaveConversation(@ConnectedSocket() client: Socket, @MessageBody() body: { conversationId: string }) {
    client.leave(`conv:${body.conversationId}`);
  }

  @SubscribeMessage('send-message')
  async handleMessage(@ConnectedSocket() client: Socket, @MessageBody() body: { conversationId: string; text: string; attachmentUrl?: string }) {
    const userId = client.data.userId;
    const message = await this.messagesService.sendMessage(userId, body.conversationId, body.text, body.attachmentUrl);

    // Broadcast to all in conversation room
    this.server.to(`conv:${body.conversationId}`).emit('new-message', message);

    // Notify offline members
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

  @SubscribeMessage('typing')
  handleTyping(@ConnectedSocket() client: Socket, @MessageBody() body: { conversationId: string }) {
    client.to(`conv:${body.conversationId}`).emit('user-typing', { userId: client.data.userId });
  }

  @SubscribeMessage('stop-typing')
  handleStopTyping(@ConnectedSocket() client: Socket, @MessageBody() body: { conversationId: string }) {
    client.to(`conv:${body.conversationId}`).emit('user-stop-typing', { userId: client.data.userId });
  }

  @SubscribeMessage('mark-read')
  async handleMarkRead(@ConnectedSocket() client: Socket, @MessageBody() body: { conversationId: string }) {
    await this.messagesService.markConversationRead(client.data.userId, body.conversationId);
    client.to(`conv:${body.conversationId}`).emit('messages-read', { userId: client.data.userId });
  }

  getOnlineUsers(): string[] {
    return Array.from(this.onlineUsers.keys());
  }
}
