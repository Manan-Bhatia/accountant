import { Injectable } from '@nestjs/common';
import { RecurringService } from '../../recurring/recurring.service';
import { AccountsService } from '../../accounts/accounts.service';
import { CategoriesService } from '../../categories/categories.service';

@Injectable()
export class RecurringTools {
  constructor(
    private recurringService: RecurringService,
    private accountsService: AccountsService,
    private categoriesService: CategoriesService,
  ) {}

  async createRecurringTemplate(
    userId: number,
    args: {
      name: string;
      amount: number;
      from_account?: string;
      to_account?: string;
      category?: string;
      schedule_description?: string;
    },
  ): Promise<string> {
    const existing = await this.recurringService.findByNameCaseInsensitive(
      userId,
      args.name,
    );
    if (existing) {
      return JSON.stringify({
        success: false,
        error: `Recurring template "${args.name}" already exists`,
      });
    }

    let fromAccountId: number | null = null;
    let toAccountId: number | null = null;
    let categoryId: number | null = null;
    let currency = 'USD';

    if (args.from_account) {
      const account = await this.accountsService.findByNameCaseInsensitive(
        userId,
        args.from_account,
      );
      if (!account) {
        return JSON.stringify({
          success: false,
          error: `Account "${args.from_account}" not found`,
        });
      }
      fromAccountId = account.id;
      currency = account.currency;
    }

    if (args.to_account) {
      const account = await this.accountsService.findByNameCaseInsensitive(
        userId,
        args.to_account,
      );
      if (!account) {
        return JSON.stringify({
          success: false,
          error: `Account "${args.to_account}" not found`,
        });
      }
      toAccountId = account.id;
      if (!fromAccountId) {
        currency = account.currency;
      }
    }

    if (args.category) {
      const category = await this.categoriesService.findOrCreate(
        userId,
        args.category,
      );
      categoryId = category.id;
    }

    const template = await this.recurringService.create(userId, {
      name: args.name,
      amount: args.amount,
      currency,
      fromAccountId,
      toAccountId,
      categoryId,
      scheduleDescription: args.schedule_description,
    });

    return JSON.stringify({
      success: true,
      template: {
        id: template.id,
        name: template.name,
        amount: template.amount,
        currency: template.currency,
        fromAccount: args.from_account,
        toAccount: args.to_account,
        category: args.category,
        scheduleDescription: template.scheduleDescription,
      },
    });
  }

  async listRecurringTemplates(userId: number): Promise<string> {
    const templates = await this.recurringService.findAll(userId);

    return JSON.stringify({
      templates: templates.map((t) => ({
        id: t.id,
        name: t.name,
        amount: t.amount,
        currency: t.currency,
        fromAccount: t.fromAccount?.name || null,
        toAccount: t.toAccount?.name || null,
        category: t.category?.name || null,
        scheduleDescription: t.scheduleDescription,
        type: t.fromAccountId && t.toAccountId
          ? 'transfer'
          : t.fromAccountId
            ? 'expense'
            : 'income',
      })),
    });
  }

  async executeRecurringTemplate(
    userId: number,
    args: { name: string },
  ): Promise<string> {
    try {
      const transaction = await this.recurringService.executeByName(
        userId,
        args.name,
      );

      return JSON.stringify({
        success: true,
        message: `Executed recurring template "${args.name}"`,
        transaction: {
          id: transaction.id,
          amount: transaction.amount,
          currency: transaction.currency,
          date: transaction.date,
        },
      });
    } catch (error) {
      return JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
}
