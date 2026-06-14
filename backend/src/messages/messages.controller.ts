import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { MessagesService } from './messages.service';
import { JwtAuthGuard } from '../auth/guards/jwt.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';

@ApiTags('Messages')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Controller('messages')
export class MessagesController {
  constructor(private service: MessagesService) {}

  @Get('conversations')
  @ApiOperation({ summary: 'Get all conversations for current user' })
  getConversations(@CurrentUser('id') userId: string) {
    return this.service.getConversations(userId);
  }

  @Post('conversations')
  @ApiOperation({ summary: 'Start a new conversation with a user' })
  createConversation(@CurrentUser('id') userId: string, @Body() body: { otherUserId: string }) {
    return this.service.createConversation(userId, body.otherUserId);
  }

  @Get('conversations/:id/messages')
  @ApiOperation({ summary: 'Get paginated messages in a conversation' })
  getMessages(
    @CurrentUser('id') userId: string,
    @Param('id') conversationId: string,
    @Query() pagination: PaginationDto,
  ) {
    return this.service.getMessages(userId, conversationId, pagination);
  }

  @Post('conversations/:id/messages')
  @ApiOperation({ summary: 'Send a message (HTTP fallback, prefer WebSocket)' })
  sendMessage(
    @CurrentUser('id') userId: string,
    @Param('id') conversationId: string,
    @Body() body: { text: string; attachmentUrl?: string },
  ) {
    return this.service.sendMessage(userId, conversationId, body.text, body.attachmentUrl);
  }
}
