import { Injectable } from '@nestjs/common';
import { TransactionsService } from '../../transactions/transactions.service';
import { AccountsService } from '../../accounts/accounts.service';

@Injectable()
export class AnalyticsTools {
  constructor(
    private transactionsService: TransactionsService,
    private accountsService: AccountsService,
  ) {}

  async getBalanceSummary(userId: number): Promise<string> {
    const accounts = await this.accountsService.findAll(userId);
    const accountBalances = await Promise.all(
      accounts.map(async (account) => {
        const balance = await this.accountsService.getBalance(
          userId,
          account.id,
        );
        return {
          name: account.name,
          currency: account.currency,
          balance,
        };
      }),
    );

    const totalBalance = await this.transactionsService.getTotalBalance(userId);

    return JSON.stringify({
      accounts: accountBalances,
      totalBalance,
    });
  }

  async getSpendingByCategory(
    userId: number,
    args: { from_date?: string; to_date?: string },
  ): Promise<string> {
    const spending = await this.transactionsService.getSpendingByCategory(
      userId,
      args.from_date ? new Date(args.from_date) : undefined,
      args.to_date ? new Date(args.to_date) : undefined,
    );

    const totalSpending = spending.reduce((sum, s) => sum + s.total, 0);

    return JSON.stringify({
      spending,
      totalSpending,
    });
  }

  async getCategoryTotals(
    userId: number,
    args: { from_date?: string; to_date?: string },
  ): Promise<string> {
    const totals = await this.transactionsService.getCategoryTotals(
      userId,
      args.from_date ? new Date(args.from_date) : undefined,
      args.to_date ? new Date(args.to_date) : undefined,
    );

    const totalIncome = totals.income.reduce((sum, i) => sum + i.total, 0);
    const totalExpenses = totals.expenses.reduce((sum, e) => sum + e.total, 0);

    return JSON.stringify({
      income: totals.income,
      expenses: totals.expenses,
      totalIncome,
      totalExpenses,
      netIncome: totalIncome - totalExpenses,
    });
  }
}
