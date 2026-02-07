import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RecurringTemplate } from './entities/recurring-template.entity';
import { TransactionsService } from '../transactions/transactions.service';
import { Transaction } from '../transactions/entities/transaction.entity';

export interface CreateRecurringTemplateDto {
  name: string;
  amount: number;
  currency?: string;
  fromAccountId?: number | null;
  toAccountId?: number | null;
  categoryId?: number | null;
  scheduleDescription?: string;
}

@Injectable()
export class RecurringService {
  constructor(
    @InjectRepository(RecurringTemplate)
    private recurringRepository: Repository<RecurringTemplate>,
    private transactionsService: TransactionsService,
  ) {}

  async create(
    userId: number,
    data: CreateRecurringTemplateDto,
  ): Promise<RecurringTemplate> {
    const template = this.recurringRepository.create({
      ...data,
      userId,
      currency: data.currency || 'USD',
    });
    return this.recurringRepository.save(template);
  }

  async findAll(userId: number): Promise<RecurringTemplate[]> {
    return this.recurringRepository.find({
      where: { userId },
      relations: ['fromAccount', 'toAccount', 'category'],
      order: { name: 'ASC' },
    });
  }

  async findById(
    userId: number,
    id: number,
  ): Promise<RecurringTemplate | null> {
    return this.recurringRepository.findOne({
      where: { id, userId },
      relations: ['fromAccount', 'toAccount', 'category'],
    });
  }

  async findByName(
    userId: number,
    name: string,
  ): Promise<RecurringTemplate | null> {
    return this.recurringRepository.findOne({
      where: { userId, name },
      relations: ['fromAccount', 'toAccount', 'category'],
    });
  }

  async findByNameCaseInsensitive(
    userId: number,
    name: string,
  ): Promise<RecurringTemplate | null> {
    const templates = await this.recurringRepository.find({
      where: { userId },
      relations: ['fromAccount', 'toAccount', 'category'],
    });
    return (
      templates.find((t) => t.name.toLowerCase() === name.toLowerCase()) || null
    );
  }

  async execute(userId: number, templateId: number): Promise<Transaction> {
    const template = await this.findById(userId, templateId);
    if (!template) {
      throw new NotFoundException('Recurring template not found');
    }

    return this.transactionsService.create(userId, {
      amount: template.amount,
      currency: template.currency,
      fromAccountId: template.fromAccountId,
      toAccountId: template.toAccountId,
      categoryId: template.categoryId,
      note: `Recurring: ${template.name}`,
      date: new Date(),
    });
  }

  async executeByName(userId: number, name: string): Promise<Transaction> {
    const template = await this.findByNameCaseInsensitive(userId, name);
    if (!template) {
      throw new NotFoundException(`Recurring template "${name}" not found`);
    }
    return this.execute(userId, template.id);
  }

  async delete(userId: number, id: number): Promise<void> {
    const template = await this.findById(userId, id);
    if (!template) {
      throw new NotFoundException('Recurring template not found');
    }
    await this.recurringRepository.remove(template);
  }
}
