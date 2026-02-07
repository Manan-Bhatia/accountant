import { Injectable } from '@nestjs/common';
import { OllamaService, OllamaMessage } from './ollama.service';
import { ALL_TOOLS } from './tools/tool-registry';
import { AccountTools } from './tools/account.tools';
import { TransactionTools } from './tools/transaction.tools';
import { AnalyticsTools } from './tools/analytics.tools';
import { RecurringTools } from './tools/recurring.tools';
import { CategoryTools } from './tools/category.tools';

const SYSTEM_PROMPT = `You are a helpful financial assistant for a personal accounting application. You help users manage their accounts, record transactions, and analyze their finances.

You have access to tools to:
- Create and list accounts (wallet, savings, etc.)
- Record expenses, income, and transfers
- List and filter transactions
- Create and execute recurring transaction templates
- Get balance summaries and spending analytics
- Manage categories

When a user mentions spending or paying for something, use record_expense.
When a user mentions receiving money, salary, or income, use record_income.
When a user asks to move money between accounts, use transfer.
When a user sets up a recurring payment (like rent, subscriptions), use create_recurring_template.
When a user says phrases like "pay my rent" and there's a matching template, use execute_recurring_template.

Always be helpful and confirm actions you've taken. If you need clarification (like which account to use), ask the user.

For categories, try to infer appropriate ones from context (e.g., "groceries" -> "Food", "uber" -> "Transport").`;

@Injectable()
export class ChatService {
  constructor(
    private ollamaService: OllamaService,
    private accountTools: AccountTools,
    private transactionTools: TransactionTools,
    private analyticsTools: AnalyticsTools,
    private recurringTools: RecurringTools,
    private categoryTools: CategoryTools,
  ) {}

  async processMessage(userId: number, message: string): Promise<string> {
    const messages: OllamaMessage[] = [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: message },
    ];

    const executeToolCall = async (
      name: string,
      args: Record<string, unknown>,
    ): Promise<string> => {
      return this.executeTool(userId, name, args);
    };

    try {
      const response = await this.ollamaService.chatWithToolLoop(
        messages,
        ALL_TOOLS,
        executeToolCall,
      );
      return response;
    } catch (error) {
      if (error instanceof Error) {
        return `I encountered an error: ${error.message}. Please make sure Ollama is running.`;
      }
      return 'An unexpected error occurred. Please try again.';
    }
  }

  private async executeTool(
    userId: number,
    name: string,
    args: Record<string, unknown>,
  ): Promise<string> {
    switch (name) {
      // Account tools
      case 'create_account':
        return this.accountTools.createAccount(
          userId,
          args as { name: string; currency?: string },
        );
      case 'list_accounts':
        return this.accountTools.listAccounts(userId);
      case 'get_account_balance':
        return this.accountTools.getAccountBalance(
          userId,
          args as { account_name: string },
        );

      // Transaction tools
      case 'record_expense':
        return this.transactionTools.recordExpense(
          userId,
          args as {
            amount: number;
            from_account: string;
            category?: string;
            note?: string;
            date?: string;
          },
        );
      case 'record_income':
        return this.transactionTools.recordIncome(
          userId,
          args as {
            amount: number;
            to_account: string;
            category?: string;
            note?: string;
            date?: string;
          },
        );
      case 'transfer':
        return this.transactionTools.transfer(
          userId,
          args as {
            amount: number;
            from_account: string;
            to_account: string;
            note?: string;
            date?: string;
          },
        );
      case 'list_transactions':
        return this.transactionTools.listTransactions(
          userId,
          args as {
            account?: string;
            category?: string;
            from_date?: string;
            to_date?: string;
            limit?: number;
          },
        );

      // Analytics tools
      case 'get_balance_summary':
        return this.analyticsTools.getBalanceSummary(userId);
      case 'get_spending_by_category':
        return this.analyticsTools.getSpendingByCategory(
          userId,
          args as { from_date?: string; to_date?: string },
        );
      case 'get_category_totals':
        return this.analyticsTools.getCategoryTotals(
          userId,
          args as { from_date?: string; to_date?: string },
        );

      // Recurring tools
      case 'create_recurring_template':
        return this.recurringTools.createRecurringTemplate(
          userId,
          args as {
            name: string;
            amount: number;
            from_account?: string;
            to_account?: string;
            category?: string;
            schedule_description?: string;
          },
        );
      case 'list_recurring_templates':
        return this.recurringTools.listRecurringTemplates(userId);
      case 'execute_recurring_template':
        return this.recurringTools.executeRecurringTemplate(
          userId,
          args as { name: string },
        );

      // Category tools
      case 'list_categories':
        return this.categoryTools.listCategories(userId);
      case 'create_category':
        return this.categoryTools.createCategory(
          userId,
          args as { name: string },
        );

      default:
        return JSON.stringify({ error: `Unknown tool: ${name}` });
    }
  }
}
