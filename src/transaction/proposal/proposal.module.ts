import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CHECKCHANNELPRIORITY } from 'src/entity/CHECKCHANNELPRIORITY.entity';
import { MSTDOCUMENT_FLOW_MASTER } from 'src/entity/MSTDOCUMENT_FLOW_MASTER.entity';
import { TRNPMSPROPOSAL } from 'src/entity/TRNPMSPROPOSAL.entity';
import { TRNPMSPROPOSALATTACH } from 'src/entity/TRNPMSPROPOSALATTACH.entity';
import { TRNPMSPROPOSALCHANNEL } from 'src/entity/TRNPMSPROPOSALCHANNEL.entity';
import { TRNPMSPROPOSALFUNDINGAGENCIES } from 'src/entity/TRNPMSPROPOSALFUNDINGAGENCIES.entity';
import { TRNPMSPROPOSALPROPOSEDBUDGET } from 'src/entity/TRNPMSPROPOSALPROPOSEDBUDGET.entity';
import { TRNPMSPROPOSALTABLEATTACH } from 'src/entity/TRNPMSPROPOSALTABLEATTACH.entity';
import { MSTEMPROLEDEFINE } from 'src/entity/MSTEMPROLEDEFINE.entity';
import { ProposalController } from './proposal.controller';
import { ProposalService } from './proposal.service';
import { MailModule } from '../../mail/mail.module';
import { MSTFUNDINGAGENCY } from 'src/entity/MSTFUNDINGAGENCY.entity';
import { MSTCOMMDEPARTMENT } from 'src/entity/MSTCOMMDEPARTMENT.entity';
import { TRNPMSPROPOSALPSANCTIONBUDGET } from 'src/entity/TRNPMSPROPOSALPSANCTIONBUDGET.entity';
import { SANCTIONAMOUNT } from 'src/entity/SANCTIONAMOUNT.entity';
@Module({
  imports: [TypeOrmModule.forFeature([MSTFUNDINGAGENCY, MSTCOMMDEPARTMENT, MSTEMPROLEDEFINE, TRNPMSPROPOSAL, TRNPMSPROPOSALATTACH, TRNPMSPROPOSALPROPOSEDBUDGET, TRNPMSPROPOSALFUNDINGAGENCIES, TRNPMSPROPOSALCHANNEL, MSTDOCUMENT_FLOW_MASTER, CHECKCHANNELPRIORITY, TRNPMSPROPOSALTABLEATTACH, TRNPMSPROPOSALPSANCTIONBUDGET, SANCTIONAMOUNT]),
    MailModule
  ],
  controllers: [ProposalController],
  providers: [ProposalService,
  ]
})
export class ProposalModule { }
