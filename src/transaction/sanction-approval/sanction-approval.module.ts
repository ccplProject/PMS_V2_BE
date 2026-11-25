import { Module } from '@nestjs/common';
import { SanctionApprovalController } from './sanction-approval.controller';
import { SanctionApprovalService } from './sanction-approval.service';
import { TRNPMSPROPOSAL } from '../../entity/TRNPMSPROPOSAL.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TRNPMSPROPOSALFUNDINGAGENCIES } from 'src/entity/TRNPMSPROPOSALFUNDINGAGENCIES.entity';
import { SANCTIONAMOUNT } from 'src/entity/SANCTIONAMOUNT.entity';
import { TRNPMSPROPOSALPSANCTIONBUDGET } from 'src/entity/TRNPMSPROPOSALPSANCTIONBUDGET.entity';
@Module({
  imports: [TypeOrmModule.forFeature([TRNPMSPROPOSAL, SANCTIONAMOUNT, TRNPMSPROPOSALPSANCTIONBUDGET, TRNPMSPROPOSALFUNDINGAGENCIES])],
  controllers: [SanctionApprovalController],
  providers: [SanctionApprovalService]
})
export class SanctionApprovalModule { }
