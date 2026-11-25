import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MSTFELLOW_ALLOWANCE } from 'src/entity/MSTFELLOW_ALLOWANCE.entity';
import { FellowAllowanceController } from './fellow-allowance.controller';
import { FellowAllowanceService } from './fellow-allowance.service';

@Module({
  imports: [TypeOrmModule.forFeature([MSTFELLOW_ALLOWANCE])],
  controllers: [FellowAllowanceController],
  providers: [FellowAllowanceService]
})
export class FellowAllowanceModule {}
