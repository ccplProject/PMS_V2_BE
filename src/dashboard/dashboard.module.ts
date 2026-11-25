import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { REQUESTITEMPURCHASEPERMISSION } from '../entity/REQUESTITEMPURCHASEPERMISSION.entity';
import { REQUESTITEMPURCHASEPERMISSIONATTACH } from '../entity/REQUESTITEMPURCHASEPERMISSIONATTACH.entity';
import { REQUESTTRAVELPERMISSION } from '../entity/REQUESTTRAVELPERMISSION.entity';
import { REQUESTTRAVELPERMISSIONATTACH } from '../entity/REQUESTTRAVELPERMISSIONATTACH.entity';
import { MSTFELLOW } from '../entity/MSTFELLOW.entity';
import { TRNPMSPROPOSAL } from '../entity/TRNPMSPROPOSAL.entity';
import { FELLOWPAYMENT } from '../entity/FELLOWPAYMENT.entity';
import { TRNPMSPROPOSALPSANCTIONBUDGET } from '../entity/TRNPMSPROPOSALPSANCTIONBUDGET.entity';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { MSTFUNDINGAGENCY } from 'src/entity/MSTFUNDINGAGENCY.entity';
import { MSTCOMMDEPARTMENT } from 'src/entity/MSTCOMMDEPARTMENT.entity';
import { MSTSCHEME } from 'src/entity/MSTSCHEME.entity';
import { MSTEMPROLEDEFINE } from 'src/entity/MSTEMPROLEDEFINE.entity';
import { TRAVELPLANAME } from 'src/entity/NAMETRAVELPLAN.entity';
import { TRNPMSPROPOSALCHANNEL } from '../entity/TRNPMSPROPOSALCHANNEL.entity'
import { TRNPMSPROPOSALFUNDINGAGENCIES } from 'src/entity/TRNPMSPROPOSALFUNDINGAGENCIES.entity';

@Module({
  imports: [TypeOrmModule.forFeature([TRNPMSPROPOSAL, TRNPMSPROPOSALFUNDINGAGENCIES, TRNPMSPROPOSALCHANNEL, REQUESTTRAVELPERMISSION, REQUESTITEMPURCHASEPERMISSION, REQUESTITEMPURCHASEPERMISSIONATTACH,
    REQUESTTRAVELPERMISSIONATTACH, MSTFELLOW, TRAVELPLANAME, TRNPMSPROPOSALPSANCTIONBUDGET, FELLOWPAYMENT, MSTFUNDINGAGENCY, MSTCOMMDEPARTMENT, MSTSCHEME, MSTEMPROLEDEFINE])],
  controllers: [DashboardController],
  providers: [DashboardService]
})
export class DashboardModule { }
