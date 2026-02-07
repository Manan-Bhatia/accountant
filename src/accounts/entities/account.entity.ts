import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Transaction } from '../../transactions/entities/transaction.entity';
import { RecurringTemplate } from '../../recurring/entities/recurring-template.entity';

@Entity('accounts')
export class Account {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ default: 'USD' })
  currency: string;

  @Column()
  userId: number;

  @ManyToOne(() => User, (user) => user.accounts, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => Transaction, (transaction) => transaction.fromAccount)
  outgoingTransactions: Transaction[];

  @OneToMany(() => Transaction, (transaction) => transaction.toAccount)
  incomingTransactions: Transaction[];

  @OneToMany(() => RecurringTemplate, (template) => template.fromAccount)
  recurringFromTemplates: RecurringTemplate[];

  @OneToMany(() => RecurringTemplate, (template) => template.toAccount)
  recurringToTemplates: RecurringTemplate[];
}
