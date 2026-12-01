import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectYearController } from './project-year.controller';
import { ProjectYearService } from './project-year.service';
import { TRNPMSPROPOSAL } from 'src/entity/TRNPMSPROPOSAL.entity';
import { TRNPMSPROPOSALPSANCTIONBUDGET } from 'src/entity/TRNPMSPROPOSALPSANCTIONBUDGET.entity';
import { SANCTIONAMOUNT } from 'src/entity/SANCTIONAMOUNT.entity';
import { REQUESTITEMPURCHASEPERMISSION } from 'src/entity/REQUESTITEMPURCHASEPERMISSION.entity';
import { ASACTUALITEMPURCHASE } from 'src/entity/ASACTUALITEMPURCHASE.entity';
import { TRAVELPLANAME } from 'src/entity/NAMETRAVELPLAN.entity';
import { ASACTUALTRAVELESTIMATE } from 'src/entity/ASACTUALTRAVELESTIMATE.entity';
import { PROJECTPAYMENT } from 'src/entity/PROJECTPAYMENT.entity';
import { MSTPROJECTITEMHEAD } from 'src/entity/MSTPROJECTITEMHEAD.entity';

@Module({
  imports: [TypeOrmModule.forFeature([
    TRNPMSPROPOSAL, TRNPMSPROPOSALPSANCTIONBUDGET, SANCTIONAMOUNT, REQUESTITEMPURCHASEPERMISSION, ASACTUALITEMPURCHASE,
    TRAVELPLANAME, ASACTUALTRAVELESTIMATE, PROJECTPAYMENT, MSTPROJECTITEMHEAD,
  ])],
  controllers: [ProjectYearController],
  providers: [ProjectYearService],
})
export class ProjectYearModule {}
