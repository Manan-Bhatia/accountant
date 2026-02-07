import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RecurringService } from './recurring.service';
import { RecurringTemplate } from './entities/recurring-template.entity';
import { TransactionsModule } from '../transactions/transactions.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([RecurringTemplate]),
    TransactionsModule,
  ],
  providers: [RecurringService],
  exports: [RecurringService],
})
export class RecurringModule {}
