import { Module } from '@nestjs/common';
import { BankBranchService } from './bank-branch.service';
import { BankBranchController } from './bank-branch.controller';
import { MSTBANKBRANCH } from 'src/entity/MSTBANKBRANCH.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([MSTBANKBRANCH])],
  providers: [BankBranchService],
  controllers: [BankBranchController]
})
export class BankBranchModule {}
