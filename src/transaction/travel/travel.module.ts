import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { REQUESTTRAVELPERMISSION } from '../../entity/REQUESTTRAVELPERMISSION.entity';
import { REQUESTTRAVELPERMISSIONATTACH } from '../../entity/REQUESTTRAVELPERMISSIONATTACH.entity';
import { TRNTRAVELPERMISSIONCHANNEL } from '../../entity/TRNTRAVELPERMISSIONCHANNEL.entity'
import { MSTDOCUMENT_FLOW_MASTER } from '../../entity/MSTDOCUMENT_FLOW_MASTER.entity'
import { TravelController } from './travel.controller';
import { TravelService } from './travel.service';
import { ASACTUALTRAVELESTIMATE } from '../../entity/ASACTUALTRAVELESTIMATE.entity';
import { ASACTUALTRAVELESTIMATEATTACH } from '../../entity/ASACTUALTRAVELESTIMATEATTACH.entity';
import { TRAVELPLANAME } from 'src/entity/NAMETRAVELPLAN.entity';
import { CHECKCHANNELPRIORITY } from 'src/entity/CHECKCHANNELPRIORITY.entity';
import { TRNPMSPROPOSALTABLETRAVELATTACH } from 'src/entity/TRNPMSPROPOSALTABLETRAVELATTACH.entity';
import { MSTEMPROLEDEFINE } from 'src/entity/MSTEMPROLEDEFINE.entity';
import { TRNPMSPROPOSAL } from 'src/entity/TRNPMSPROPOSAL.entity';
import { MailModule } from '../../mail/mail.module';
import { MSTFUNDINGAGENCY } from 'src/entity/MSTFUNDINGAGENCY.entity';
import { MSTCOMMDEPARTMENT } from 'src/entity/MSTCOMMDEPARTMENT.entity';
@Module({
  imports: [TypeOrmModule.forFeature([REQUESTTRAVELPERMISSION, REQUESTTRAVELPERMISSIONATTACH, ASACTUALTRAVELESTIMATEATTACH,
    ASACTUALTRAVELESTIMATE, MSTEMPROLEDEFINE, TRNPMSPROPOSAL, TRNTRAVELPERMISSIONCHANNEL, MSTDOCUMENT_FLOW_MASTER, TRAVELPLANAME, CHECKCHANNELPRIORITY, TRNPMSPROPOSALTABLETRAVELATTACH, MSTFUNDINGAGENCY, MSTCOMMDEPARTMENT]),
    MailModule],
  controllers: [TravelController],
  providers: [TravelService]
})
export class TravelModule { }
