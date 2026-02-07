import { Module } from '@nestjs/common';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { OllamaService } from './ollama.service';
import { AccountTools } from './tools/account.tools';
import { TransactionTools } from './tools/transaction.tools';
import { AnalyticsTools } from './tools/analytics.tools';
import { RecurringTools } from './tools/recurring.tools';
import { CategoryTools } from './tools/category.tools';
import { AccountsModule } from '../accounts/accounts.module';
import { TransactionsModule } from '../transactions/transactions.module';
import { CategoriesModule } from '../categories/categories.module';
import { RecurringModule } from '../recurring/recurring.module';

@Module({
  imports: [
    AccountsModule,
    TransactionsModule,
    CategoriesModule,
    RecurringModule,
  ],
  controllers: [ChatController],
  providers: [
    ChatService,
    OllamaService,
    AccountTools,
    TransactionTools,
    AnalyticsTools,
    RecurringTools,
    CategoryTools,
  ],
})
export class ChatModule {}
