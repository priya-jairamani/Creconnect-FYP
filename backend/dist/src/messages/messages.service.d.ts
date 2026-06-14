import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto } from '../common/dto/pagination.dto';
export declare class MessagesService {
    private prisma;
    constructor(prisma: PrismaService);
    getConversations(userId: string): Promise<{
        conversationId: string;
        lastReadAt: Date;
        conversation: {
            members: ({
                user: {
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
                userId: string;
                conversationId: string;
                joinedAt: Date;
                lastReadAt: Date;
            })[];
            messages: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                body: string;
                isRead: boolean;
                conversationId: string;
                senderId: string;
                attachmentUrl: string | null;
                attachmentType: string | null;
            }[];
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            collaborationId: string | null;
        };
        otherMembers: {
            userId: string;
            name: string;
            avatar: string;
        }[];
        lastMessage: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            body: string;
            isRead: boolean;
            conversationId: string;
            senderId: string;
            attachmentUrl: string | null;
            attachmentType: string | null;
        };
    }[]>;
    getMessages(userId: string, conversationId: string, pagination: PaginationDto): Promise<import("../common/dto/pagination.dto").PaginatedResult<{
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
    }>>;
    sendMessage(userId: string, conversationId: string, body: string, attachmentUrl?: string): Promise<{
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
    createConversation(userId: string, otherUserId: string): Promise<{
        members: {
            id: string;
            userId: string;
            conversationId: string;
            joinedAt: Date;
            lastReadAt: Date;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        collaborationId: string | null;
    }>;
    markConversationRead(userId: string, conversationId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
    getConversationMembers(conversationId: string): Promise<{
        id: string;
        userId: string;
        conversationId: string;
        joinedAt: Date;
        lastReadAt: Date;
    }[]>;
}
