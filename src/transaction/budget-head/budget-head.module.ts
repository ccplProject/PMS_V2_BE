import { Module } from '@nestjs/common';
import { BudgetHeadController } from './budget-head.controller';
import { BudgetHeadService } from './budget-head.service';
import { TRNPMSPROPOSALBUDGETHEADI } from '../../entity/TRNPMSPROPOSALBUDGETHEADI.entity'
import { TRNPMSPROPOSALPSANCTIONBUDGET } from '../../entity/TRNPMSPROPOSALPSANCTIONBUDGET.entity'
import { TypeOrmModule } from '@nestjs/typeorm';
import { TRNPMSPROPOSAL } from 'src/entity/TRNPMSPROPOSAL.entity';
import { TRNPMSPROPOSALBUDGETHEAD } from 'src/entity/TRNPMSPROPOSALBUDGETHEAD.entity';
import { TRNPMSPROPOSALPROPOSEDBUDGET } from 'src/entity/TRNPMSPROPOSALPROPOSEDBUDGET.entity';
import { SANCTIONAMOUNT } from 'src/entity/SANCTIONAMOUNT.entity';
import { TRNPMSBUDGETTABLEATTACH } from 'src/entity/TRNPMSBUDGETTABLEATTACH.entity';
import { TRNPMSPROPOSALFUNDINGAGENCIES } from 'src/entity/TRNPMSPROPOSALFUNDINGAGENCIES.entity';
import { TRNPMSPROPOSALFUNDINGAGENCIESSECOND } from 'src/entity/TRNPMSPROPOSALFUNDINGAGENCIESSECOND.entity';

import { MailModule } from '../../mail/mail.module';
import { MSTEMPROLEDEFINE } from 'src/entity/MSTEMPROLEDEFINE.entity';
import { SCHEMEBUDGETHEAD } from 'src/entity/SCHEMEBUDGETHEAD.entity';

@Module({
  imports: [TypeOrmModule.forFeature([TRNPMSPROPOSALFUNDINGAGENCIES, TRNPMSPROPOSALFUNDINGAGENCIESSECOND,MSTEMPROLEDEFINE, TRNPMSPROPOSALBUDGETHEADI, TRNPMSBUDGETTABLEATTACH, TRNPMSPROPOSALPROPOSEDBUDGET, TRNPMSPROPOSALBUDGETHEAD, TRNPMSPROPOSALPSANCTIONBUDGET, TRNPMSPROPOSAL,
    SANCTIONAMOUNT, SCHEMEBUDGETHEAD]), MailModule],
  controllers: [BudgetHeadController],
  providers: [BudgetHeadService]
})
export class BudgetHeadModule { }
