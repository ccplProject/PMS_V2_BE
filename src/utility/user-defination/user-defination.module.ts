import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserDefinationController } from './user-defination.controller';
import { UserDefinationService } from './user-defination.service';
import { USERDEFINATION } from './entity/user-defination.entity';
import { ROLEDATAMASTER } from './entity/role-master.entity';
import { ROLEHASPERMISSION } from './entity/role-has-permission.entity';
import { ROLE_DEFINE } from './entity/role-define.entity';
import { MENULIST } from './entity/menulist.entity';
import { System_master } from './entity/system.entity';
import { MSTCOMMEMPLOYEE } from '../../entity/MSTCOMMEMPLOYEE.entity';
import { MSTEMPROLEDEFINE } from 'src/entity/MSTEMPROLEDEFINE.entity';
import { MSTEMPROLEMASTER } from 'src/entity/MSTEMPROLEMASTER.entity';
import { MSTEMPROLEHASPERMISSION } from 'src/entity/MSTEMPROLEHASPERMISSION.entity';
import { CONTENTMASTER } from 'src/entity/CONTENTMASTER.entity';
import { LETTERIDWISE } from 'src/entity/LETTERIDWISE.entity';
import { TRNPMSPROPOSALPSANCTIONBUDGET } from 'src/entity/TRNPMSPROPOSALPSANCTIONBUDGET.entity';
// import {AuthModule} from '../../auth/auth.module'
// import { NgxNumToWordsModule } from 'ngx-num-to-words';
// import { NgxNumToWordsService } from 'ngx-num-to-words';
import { TRNPMSPROPOSAL } from 'src/entity/TRNPMSPROPOSAL.entity';
import { PROJECTPAYMENT } from 'src/entity/PROJECTPAYMENT.entity';
import { LETTERIDWISEEXPENDITURE } from 'src/entity/LETTERIDWISEEXPENDITURE.entity';
import { EXPENDITURECONTENTMASTER } from 'src/entity/EXPENDITURECONTENTMASTER.entity';
import { TRNPMSPROPOSALFUNDINGAGENCIES } from 'src/entity/TRNPMSPROPOSALFUNDINGAGENCIES.entity';
import { ASACTUALTRAVELESTIMATE } from 'src/entity/ASACTUALTRAVELESTIMATE.entity';
import { ASACTUALITEMPURCHASE } from 'src/entity/ASACTUALITEMPURCHASE.entity';

@Module({
  imports: [TypeOrmModule.forFeature([
    // USERDEFINATION,
    MSTCOMMEMPLOYEE,
    // ROLEDATAMASTER,
    MSTEMPROLEMASTER,
    // ROLEHASPERMISSION, 
    MSTEMPROLEHASPERMISSION,
    // ROLE_DEFINE,
    MSTEMPROLEDEFINE,
    // MENULIST,
    System_master,
    CONTENTMASTER,
    LETTERIDWISE,
    TRNPMSPROPOSALPSANCTIONBUDGET,
    TRNPMSPROPOSAL,
    PROJECTPAYMENT,
    LETTERIDWISEEXPENDITURE,
    EXPENDITURECONTENTMASTER,
    TRNPMSPROPOSALFUNDINGAGENCIES,
    ASACTUALTRAVELESTIMATE,
    ASACTUALITEMPURCHASE

  ]),
    // AuthModule
    // NgxNumToWordsModule
  ],
  controllers: [UserDefinationController],
  providers: [UserDefinationService,
    // NgxNumToWordsService
  ],
  exports: [UserDefinationService]
})
export class UserDefinationModule { }
