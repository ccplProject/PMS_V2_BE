import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MSTBANK } from 'src/entity/MSTBANK.entity';
import { BankController } from './bank.controller';
import { BankService } from './bank.service';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [TypeOrmModule.forFeature([MSTBANK]),
  HttpModule],
  controllers: [BankController],
  providers: [BankService]
})
export class BankModule {}
