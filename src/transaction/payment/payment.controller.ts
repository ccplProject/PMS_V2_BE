import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { PROJECTPAYMENT } from 'src/entity/PROJECTPAYMENT.entity';
import { PaymentService } from './payment.service'

@Controller('payment')
export class PaymentController {
    constructor(private service: PaymentService) { }

    @Post('/insert')
    insert(@Body() data) {
        return this.service.insert(data)
    }

    @Get('getPayment/edit/:TRAN_NO')
    async getPayment(@Param() TRAN_NO): Promise<PROJECTPAYMENT[]> {
        return this.service.getPayment(TRAN_NO)
    }

}
