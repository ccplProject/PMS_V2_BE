import { MSTEMPROLEDEFINE } from 'src/entity/MSTEMPROLEDEFINE.entity';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FellowController } from './fellow.controller';
import { FellowService } from './fellow.service';
import { MSTFELLOW } from '../../entity/MSTFELLOW.entity';
import { MSTDOCUMENT_FLOW_MASTER } from '../../entity/MSTDOCUMENT_FLOW_MASTER.entity';
import { TRNFELLOWPERMISSIONCHANNEL } from '../../entity/TRNFELLOWPERMISSIONCHANNEL.entity';
import { FELLOWRESIGNATION } from '../../entity/FELLOWRESIGNATION.entity';
import { FELLOWPAYMENTI } from '../../entity/FELLOWPAYMENTI.entity';
import { FELLOWPAYMENT } from '../../entity/FELLOWPAYMENT.entity';
import { FELLOWPAYMENTALLOWANCE } from 'src/entity/FELLOWPAYMENTALLOWANCE.entity';
import { MSTFELLOWI } from '../../entity/MSTFELLOWI.entity'
import { FELLOWPAYMENTLEAVE } from 'src/entity/FELLOWPAYMENTLEAVE.entity';
import { CHECKCHANNELPRIORITY } from 'src/entity/CHECKCHANNELPRIORITY.entity';
@Module({
  imports: [TypeOrmModule.forFeature([MSTEMPROLEDEFINE, MSTFELLOW, MSTFELLOWI, FELLOWPAYMENTI, FELLOWPAYMENT, FELLOWPAYMENTALLOWANCE,
    MSTDOCUMENT_FLOW_MASTER, TRNFELLOWPERMISSIONCHANNEL, FELLOWRESIGNATION, FELLOWPAYMENTLEAVE, CHECKCHANNELPRIORITY])],
  controllers: [FellowController],
  providers: [FellowService]
})
export class FellowModule { }
