import { Module } from '@nestjs/common';
import { FundingAgencyController } from './funding-agency.controller';
import { FundingAgencyService } from './funding-agency.service';
import { MSTFUNDINGAGENCY } from '../../entity/MSTFUNDINGAGENCY.entity'
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([MSTFUNDINGAGENCY])],
  controllers: [FundingAgencyController],
  providers: [FundingAgencyService]
})
export class FundingAgencyModule {}
