import { Injectable } from '@nestjs/common';
import { TransactionsService } from '../../transactions/transactions.service';
import { AccountsService } from '../../accounts/accounts.service';
import { CategoriesService } from '../../categories/categories.service';

@Injectable()
export class TransactionTools {
  constructor(
    private transactionsService: TransactionsService,
    private accountsService: AccountsService,
    private categoriesService: CategoriesService,
  ) {}

  async recordExpense(
    userId: number,
    args: {
      amount: number;
      from_account: string;
      category?: string;
      note?: string;
      date?: string;
    },
  ): Promise<string> {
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

    let categoryId: number | null = null;
    if (args.category) {
      const category = await this.categoriesService.findOrCreate(
        userId,
        args.category,
      );
      categoryId = category.id;
    }

    const transaction = await this.transactionsService.recordExpense(
      userId,
      args.amount,
      account.id,
      categoryId,
      args.note,
      args.date ? new Date(args.date) : undefined,
      account.currency,
    );

    return JSON.stringify({
      success: true,
      transaction: {
        id: transaction.id,
        amount: transaction.amount,
        currency: transaction.currency,
        fromAccount: account.name,
        category: args.category,
        note: transaction.note,
        date: transaction.date,
      },
    });
  }

  async recordIncome(
    userId: number,
    args: {
      amount: number;
      to_account: string;
      category?: string;
      note?: string;
      date?: string;
    },
  ): Promise<string> {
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

    let categoryId: number | null = null;
    if (args.category) {
      const category = await this.categoriesService.findOrCreate(
        userId,
        args.category,
      );
      categoryId = category.id;
    }

    const transaction = await this.transactionsService.recordIncome(
      userId,
      args.amount,
      account.id,
      categoryId,
      args.note,
      args.date ? new Date(args.date) : undefined,
      account.currency,
    );

    return JSON.stringify({
      success: true,
      transaction: {
        id: transaction.id,
        amount: transaction.amount,
        currency: transaction.currency,
        toAccount: account.name,
        category: args.category,
        note: transaction.note,
        date: transaction.date,
      },
    });
  }

  async transfer(
    userId: number,
    args: {
      amount: number;
      from_account: string;
      to_account: string;
      note?: string;
      date?: string;
    },
  ): Promise<string> {
    const fromAccount = await this.accountsService.findByNameCaseInsensitive(
      userId,
      args.from_account,
    );
    if (!fromAccount) {
      return JSON.stringify({
        success: false,
        error: `Account "${args.from_account}" not found`,
      });
    }

    const toAccount = await this.accountsService.findByNameCaseInsensitive(
      userId,
      args.to_account,
    );
    if (!toAccount) {
      return JSON.stringify({
        success: false,
        error: `Account "${args.to_account}" not found`,
      });
    }

    const transaction = await this.transactionsService.transfer(
      userId,
      args.amount,
      fromAccount.id,
      toAccount.id,
      args.note,
      args.date ? new Date(args.date) : undefined,
      fromAccount.currency,
    );

    return JSON.stringify({
      success: true,
      transaction: {
        id: transaction.id,
        amount: transaction.amount,
        currency: transaction.currency,
        fromAccount: fromAccount.name,
        toAccount: toAccount.name,
        note: transaction.note,
        date: transaction.date,
      },
    });
  }

  async listTransactions(
    userId: number,
    args: {
      account?: string;
      category?: string;
      from_date?: string;
      to_date?: string;
      limit?: number;
    },
  ): Promise<string> {
    let accountId: number | undefined;
    let categoryId: number | undefined;

    if (args.account) {
      const account = await this.accountsService.findByNameCaseInsensitive(
        userId,
        args.account,
      );
      if (!account) {
        return JSON.stringify({
          success: false,
          error: `Account "${args.account}" not found`,
        });
      }
      accountId = account.id;
    }

    if (args.category) {
      const category = await this.categoriesService.findByNameCaseInsensitive(
        userId,
        args.category,
      );
      if (!category) {
        return JSON.stringify({
          success: false,
          error: `Category "${args.category}" not found`,
        });
      }
      categoryId = category.id;
    }

    const transactions = await this.transactionsService.findAll(userId, {
      accountId,
      categoryId,
      fromDate: args.from_date ? new Date(args.from_date) : undefined,
      toDate: args.to_date ? new Date(args.to_date) : undefined,
      limit: args.limit || 20,
    });

    return JSON.stringify({
      transactions: transactions.map((t) => ({
        id: t.id,
        amount: t.amount,
        currency: t.currency,
        fromAccount: t.fromAccount?.name || null,
        toAccount: t.toAccount?.name || null,
        category: t.category?.name || null,
        note: t.note,
        date: t.date,
        type: t.fromAccountId && t.toAccountId
          ? 'transfer'
          : t.fromAccountId
            ? 'expense'
            : 'income',
      })),
    });
  }
}
