import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ItemPurchaseController } from './item-purchase.controller';
import { ItemPurchaseService } from './item-purchase.service';
import { REQUESTITEMPURCHASEPERMISSION } from '../../entity/REQUESTITEMPURCHASEPERMISSION.entity';
import { REQUESTITEMPURCHASEPERMISSIONATTACH } from '../../entity/REQUESTITEMPURCHASEPERMISSIONATTACH.entity';
import { TRNITEMPURCHASEPERMISSIONCHANNEL } from '../../entity/TRNITEMPURCHASEPERMISSIONCHANNEL.entity';
import { MSTDOCUMENT_FLOW_MASTER } from '../../entity/MSTDOCUMENT_FLOW_MASTER.entity';
import { ASACTUALITEMPURCHASE } from '../../entity/ASACTUALITEMPURCHASE.entity'
import { ASACTUALITEMPURCHASEATTACH } from '../../entity/ASACTUALITEMPURCHASEATTACH.entity'
import { CHECKCHANNELPRIORITY } from '../../entity/CHECKCHANNELPRIORITY.entity';
import { TRNPMSPROPOSAL } from 'src/entity/TRNPMSPROPOSAL.entity';
import { MailModule } from '../../mail/mail.module';
import { MSTEMPROLEDEFINE } from 'src/entity/MSTEMPROLEDEFINE.entity';
import { MSTFUNDINGAGENCY } from 'src/entity/MSTFUNDINGAGENCY.entity';
import { MSTCOMMDEPARTMENT } from 'src/entity/MSTCOMMDEPARTMENT.entity';
@Module({
  imports: [TypeOrmModule.forFeature([REQUESTITEMPURCHASEPERMISSION, ASACTUALITEMPURCHASE, ASACTUALITEMPURCHASEATTACH,
    REQUESTITEMPURCHASEPERMISSIONATTACH, MSTEMPROLEDEFINE, TRNPMSPROPOSAL, TRNITEMPURCHASEPERMISSIONCHANNEL, MSTDOCUMENT_FLOW_MASTER, CHECKCHANNELPRIORITY, MSTFUNDINGAGENCY, MSTCOMMDEPARTMENT]), MailModule],
  controllers: [ItemPurchaseController],
  providers: [ItemPurchaseService]
})
export class ItemPurchaseModule { }
