import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MSTALLOWANCE } from 'src/entity/MSTALLOWANCE.entity';
import { AllowanceController } from './allowance.controller';
import { AllowanceService } from './allowance.service';

@Module({
  imports: [TypeOrmModule.forFeature([MSTALLOWANCE])],
  controllers: [AllowanceController],
  providers: [AllowanceService]
})
export class AllowanceModule {}
