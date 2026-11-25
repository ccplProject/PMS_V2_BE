import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TRNPMSPROPOSALFUNDINGAGENCIES } from 'src/entity/TRNPMSPROPOSALFUNDINGAGENCIES.entity';
import { TRNPMSPROPOSALFUNDINGAGENCIESATTACH } from 'src/entity/TRNPMSPROPOSALFUNDINGAGENCIESATTACH.entity';
import { FundingAgenciesController } from './funding-agencies.controller';
import { FundingAgenciesService } from './funding-agencies.service';
import { TRNPMSPROPOSAL } from '../../entity/TRNPMSPROPOSAL.entity';
import { TRNPMSPROPOSALPSANCTIONBUDGET } from 'src/entity/TRNPMSPROPOSALPSANCTIONBUDGET.entity';

@Module({
  imports: [TypeOrmModule.forFeature([TRNPMSPROPOSALFUNDINGAGENCIES, TRNPMSPROPOSALPSANCTIONBUDGET, TRNPMSPROPOSALFUNDINGAGENCIESATTACH,TRNPMSPROPOSAL])],
  controllers: [FundingAgenciesController],
  providers: [FundingAgenciesService]
})
export class FundingAgenciesModule { }
