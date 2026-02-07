import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Account } from './entities/account.entity';
import { TransactionsService } from '../transactions/transactions.service';

@Injectable()
export class AccountsService {
  constructor(
    @InjectRepository(Account)
    private accountsRepository: Repository<Account>,
  ) {}

  private transactionsService: TransactionsService;

  setTransactionsService(service: TransactionsService) {
    this.transactionsService = service;
  }

  async create(
    userId: number,
    name: string,
    currency: string = 'USD',
  ): Promise<Account> {
    const account = this.accountsRepository.create({
      name,
      currency,
      userId,
    });
    return this.accountsRepository.save(account);
  }

  async findAll(userId: number): Promise<Account[]> {
    return this.accountsRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findById(userId: number, id: number): Promise<Account | null> {
    return this.accountsRepository.findOne({
      where: { id, userId },
    });
  }

  async findByName(userId: number, name: string): Promise<Account | null> {
    return this.accountsRepository.findOne({
      where: { userId, name },
    });
  }

  async findByNameCaseInsensitive(
    userId: number,
    name: string,
  ): Promise<Account | null> {
    const accounts = await this.accountsRepository.find({
      where: { userId },
    });
    return (
      accounts.find((a) => a.name.toLowerCase() === name.toLowerCase()) || null
    );
  }

  async getBalance(userId: number, accountId: number): Promise<number> {
    if (!this.transactionsService) {
      throw new Error('TransactionsService not initialized');
    }
    return this.transactionsService.getAccountBalance(userId, accountId);
  }

  async delete(userId: number, id: number): Promise<void> {
    const account = await this.findById(userId, id);
    if (!account) {
      throw new NotFoundException('Account not found');
    }
    await this.accountsRepository.remove(account);
  }
}
