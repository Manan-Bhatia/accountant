import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ChatService } from './chat.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, CurrentUserData } from '../common/decorators/current-user.decorator';
import { ChatDto } from './dto/chat.dto';

@Controller('api')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private chatService: ChatService) {}

  @Post()
  async chat(
    @CurrentUser() user: CurrentUserData,
    @Body() chatDto: ChatDto,
  ): Promise<{ response: string }> {
    const response = await this.chatService.processMessage(
      user.id,
      chatDto.message,
    );
    return { response };
  }
}
