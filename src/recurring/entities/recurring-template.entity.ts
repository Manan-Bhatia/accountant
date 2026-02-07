import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Account } from '../../accounts/entities/account.entity';
import { Category } from '../../categories/entities/category.entity';

@Entity('recurring_templates')
export class RecurringTemplate {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column('decimal', { precision: 15, scale: 2 })
  amount: number;

  @Column({ default: 'USD' })
  currency: string;

  @Column({ nullable: true })
  fromAccountId: number | null;

  @ManyToOne(() => Account, (account) => account.recurringFromTemplates, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'fromAccountId' })
  fromAccount: Account | null;

  @Column({ nullable: true })
  toAccountId: number | null;

  @ManyToOne(() => Account, (account) => account.recurringToTemplates, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'toAccountId' })
  toAccount: Account | null;

  @Column({ nullable: true })
  categoryId: number | null;

  @ManyToOne(() => Category, (category) => category.recurringTemplates, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'categoryId' })
  category: Category | null;

  @Column({ type: 'varchar', nullable: true })
  scheduleDescription: string | null;

  @Column()
  userId: number;

  @ManyToOne(() => User, (user) => user.recurringTemplates, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'userId' })
  user: User;
}
