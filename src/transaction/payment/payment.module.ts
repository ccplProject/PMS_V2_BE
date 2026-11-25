import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PROJECTPAYMENT } from 'src/entity/PROJECTPAYMENT.entity';
import { TRNPMSPROPOSALBUDGETHEADI } from 'src/entity/TRNPMSPROPOSALBUDGETHEADI.entity';
import { PaymentController } from './payment.controller';
import { PaymentService } from './payment.service';

@Module({
  imports: [TypeOrmModule.forFeature([PROJECTPAYMENT, TRNPMSPROPOSALBUDGETHEADI])],
  controllers: [PaymentController],
  providers: [PaymentService]
})
export class PaymentModule { }
