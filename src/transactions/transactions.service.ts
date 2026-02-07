import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { Transaction } from './entities/transaction.entity';

export interface CreateTransactionDto {
  amount: number;
  currency?: string;
  note?: string;
  date?: Date;
  fromAccountId?: number | null;
  toAccountId?: number | null;
  categoryId?: number | null;
}

export interface TransactionFilters {
  accountId?: number;
  categoryId?: number;
  fromDate?: Date;
  toDate?: Date;
  limit?: number;
}

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction)
    private transactionsRepository: Repository<Transaction>,
  ) {}

  async create(
    userId: number,
    data: CreateTransactionDto,
  ): Promise<Transaction> {
    const transaction = this.transactionsRepository.create({
      ...data,
      userId,
      date: data.date || new Date(),
      currency: data.currency || 'USD',
    });
    return this.transactionsRepository.save(transaction);
  }

  async recordExpense(
    userId: number,
    amount: number,
    fromAccountId: number,
    categoryId?: number | null,
    note?: string,
    date?: Date,
    currency?: string,
  ): Promise<Transaction> {
    return this.create(userId, {
      amount,
      fromAccountId,
      toAccountId: null,
      categoryId: categoryId || null,
      note,
      date,
      currency,
    });
  }

  async recordIncome(
    userId: number,
    amount: number,
    toAccountId: number,
    categoryId?: number | null,
    note?: string,
    date?: Date,
    currency?: string,
  ): Promise<Transaction> {
    return this.create(userId, {
      amount,
      fromAccountId: null,
      toAccountId,
      categoryId: categoryId || null,
      note,
      date,
      currency,
    });
  }

  async transfer(
    userId: number,
    amount: number,
    fromAccountId: number,
    toAccountId: number,
    note?: string,
    date?: Date,
    currency?: string,
  ): Promise<Transaction> {
    return this.create(userId, {
      amount,
      fromAccountId,
      toAccountId,
      categoryId: null,
      note,
      date,
      currency,
    });
  }

  async findAll(
    userId: number,
    filters?: TransactionFilters,
  ): Promise<Transaction[]> {
    const queryBuilder = this.transactionsRepository
      .createQueryBuilder('transaction')
      .leftJoinAndSelect('transaction.fromAccount', 'fromAccount')
      .leftJoinAndSelect('transaction.toAccount', 'toAccount')
      .leftJoinAndSelect('transaction.category', 'category')
      .where('transaction.userId = :userId', { userId })
      .orderBy('transaction.date', 'DESC');

    if (filters?.accountId) {
      queryBuilder.andWhere(
        '(transaction.fromAccountId = :accountId OR transaction.toAccountId = :accountId)',
        { accountId: filters.accountId },
      );
    }

    if (filters?.categoryId) {
      queryBuilder.andWhere('transaction.categoryId = :categoryId', {
        categoryId: filters.categoryId,
      });
    }

    if (filters?.fromDate) {
      queryBuilder.andWhere('transaction.date >= :fromDate', {
        fromDate: filters.fromDate,
      });
    }

    if (filters?.toDate) {
      queryBuilder.andWhere('transaction.date <= :toDate', {
        toDate: filters.toDate,
      });
    }

    if (filters?.limit) {
      queryBuilder.take(filters.limit);
    }

    return queryBuilder.getMany();
  }

  async findById(userId: number, id: number): Promise<Transaction | null> {
    return this.transactionsRepository.findOne({
      where: { id, userId },
      relations: ['fromAccount', 'toAccount', 'category'],
    });
  }

  async getAccountBalance(userId: number, accountId: number): Promise<number> {
    const incomingResult = await this.transactionsRepository
      .createQueryBuilder('transaction')
      .select('SUM(transaction.amount)', 'total')
      .where('transaction.userId = :userId', { userId })
      .andWhere('transaction.toAccountId = :accountId', { accountId })
      .getRawOne();

    const outgoingResult = await this.transactionsRepository
      .createQueryBuilder('transaction')
      .select('SUM(transaction.amount)', 'total')
      .where('transaction.userId = :userId', { userId })
      .andWhere('transaction.fromAccountId = :accountId', { accountId })
      .getRawOne();

    const incoming = parseFloat(incomingResult?.total) || 0;
    const outgoing = parseFloat(outgoingResult?.total) || 0;

    return incoming - outgoing;
  }

  async getTotalBalance(userId: number): Promise<number> {
    const incomingResult = await this.transactionsRepository
      .createQueryBuilder('transaction')
      .select('SUM(transaction.amount)', 'total')
      .where('transaction.userId = :userId', { userId })
      .andWhere('transaction.toAccountId IS NOT NULL')
      .andWhere('transaction.fromAccountId IS NULL')
      .getRawOne();

    const outgoingResult = await this.transactionsRepository
      .createQueryBuilder('transaction')
      .select('SUM(transaction.amount)', 'total')
      .where('transaction.userId = :userId', { userId })
      .andWhere('transaction.fromAccountId IS NOT NULL')
      .andWhere('transaction.toAccountId IS NULL')
      .getRawOne();

    const incoming = parseFloat(incomingResult?.total) || 0;
    const outgoing = parseFloat(outgoingResult?.total) || 0;

    return incoming - outgoing;
  }

  async getSpendingByCategory(
    userId: number,
    fromDate?: Date,
    toDate?: Date,
  ): Promise<{ categoryId: number | null; categoryName: string; total: number }[]> {
    const queryBuilder = this.transactionsRepository
      .createQueryBuilder('transaction')
      .leftJoin('transaction.category', 'category')
      .select('transaction.categoryId', 'categoryId')
      .addSelect('category.name', 'categoryName')
      .addSelect('SUM(transaction.amount)', 'total')
      .where('transaction.userId = :userId', { userId })
      .andWhere('transaction.fromAccountId IS NOT NULL')
      .andWhere('transaction.toAccountId IS NULL')
      .groupBy('transaction.categoryId')
      .addGroupBy('category.name');

    if (fromDate) {
      queryBuilder.andWhere('transaction.date >= :fromDate', { fromDate });
    }

    if (toDate) {
      queryBuilder.andWhere('transaction.date <= :toDate', { toDate });
    }

    const results = await queryBuilder.getRawMany();
    return results.map((r) => ({
      categoryId: r.categoryId,
      categoryName: r.categoryName || 'Uncategorized',
      total: parseFloat(r.total) || 0,
    }));
  }

  async getCategoryTotals(
    userId: number,
    fromDate?: Date,
    toDate?: Date,
  ): Promise<{
    income: { categoryId: number | null; categoryName: string; total: number }[];
    expenses: { categoryId: number | null; categoryName: string; total: number }[];
  }> {
    const baseQuery = this.transactionsRepository
      .createQueryBuilder('transaction')
      .leftJoin('transaction.category', 'category')
      .select('transaction.categoryId', 'categoryId')
      .addSelect('category.name', 'categoryName')
      .addSelect('SUM(transaction.amount)', 'total')
      .where('transaction.userId = :userId', { userId });

    if (fromDate) {
      baseQuery.andWhere('transaction.date >= :fromDate', { fromDate });
    }
    if (toDate) {
      baseQuery.andWhere('transaction.date <= :toDate', { toDate });
    }

    const incomeQuery = baseQuery
      .clone()
      .andWhere('transaction.toAccountId IS NOT NULL')
      .andWhere('transaction.fromAccountId IS NULL')
      .groupBy('transaction.categoryId')
      .addGroupBy('category.name');

    const expenseQuery = this.transactionsRepository
      .createQueryBuilder('transaction')
      .leftJoin('transaction.category', 'category')
      .select('transaction.categoryId', 'categoryId')
      .addSelect('category.name', 'categoryName')
      .addSelect('SUM(transaction.amount)', 'total')
      .where('transaction.userId = :userId', { userId })
      .andWhere('transaction.fromAccountId IS NOT NULL')
      .andWhere('transaction.toAccountId IS NULL')
      .groupBy('transaction.categoryId')
      .addGroupBy('category.name');

    if (fromDate) {
      expenseQuery.andWhere('transaction.date >= :fromDate', { fromDate });
    }
    if (toDate) {
      expenseQuery.andWhere('transaction.date <= :toDate', { toDate });
    }

    const [incomeResults, expenseResults] = await Promise.all([
      incomeQuery.getRawMany(),
      expenseQuery.getRawMany(),
    ]);

    return {
      income: incomeResults.map((r) => ({
        categoryId: r.categoryId,
        categoryName: r.categoryName || 'Uncategorized',
        total: parseFloat(r.total) || 0,
      })),
      expenses: expenseResults.map((r) => ({
        categoryId: r.categoryId,
        categoryName: r.categoryName || 'Uncategorized',
        total: parseFloat(r.total) || 0,
      })),
    };
  }

  async delete(userId: number, id: number): Promise<void> {
    const transaction = await this.findById(userId, id);
    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }
    await this.transactionsRepository.remove(transaction);
  }
}
