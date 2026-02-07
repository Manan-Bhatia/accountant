import { Injectable } from '@nestjs/common';
import { AccountsService } from '../../accounts/accounts.service';

@Injectable()
export class AccountTools {
  constructor(private accountsService: AccountsService) {}

  async createAccount(
    userId: number,
    args: { name: string; currency?: string },
  ): Promise<string> {
    const existing = await this.accountsService.findByNameCaseInsensitive(
      userId,
      args.name,
    );
    if (existing) {
      return JSON.stringify({
        success: false,
        error: `Account "${args.name}" already exists`,
      });
    }

    const account = await this.accountsService.create(
      userId,
      args.name,
      args.currency,
    );
    return JSON.stringify({
      success: true,
      account: {
        id: account.id,
        name: account.name,
        currency: account.currency,
      },
    });
  }

  async listAccounts(userId: number): Promise<string> {
    const accounts = await this.accountsService.findAll(userId);
    const accountsWithBalances = await Promise.all(
      accounts.map(async (account) => {
        const balance = await this.accountsService.getBalance(
          userId,
          account.id,
        );
        return {
          id: account.id,
          name: account.name,
          currency: account.currency,
          balance,
        };
      }),
    );
    return JSON.stringify({ accounts: accountsWithBalances });
  }

  async getAccountBalance(
    userId: number,
    args: { account_name: string },
  ): Promise<string> {
    const account = await this.accountsService.findByNameCaseInsensitive(
      userId,
      args.account_name,
    );
    if (!account) {
      return JSON.stringify({
        success: false,
        error: `Account "${args.account_name}" not found`,
      });
    }

    const balance = await this.accountsService.getBalance(userId, account.id);
    return JSON.stringify({
      success: true,
      account: {
        name: account.name,
        currency: account.currency,
        balance,
      },
    });
  }
}
