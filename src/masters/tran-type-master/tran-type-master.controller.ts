import { Controller, Get } from '@nestjs/common';
import { TranTypeMasterService } from './tran-type-master.service'

@Controller('tran-type-master')
export class TranTypeMasterController {

    constructor(private tranTypeMasterService: TranTypeMasterService) { }

    @Get('/allTranType')
    getAllFundingAgency() {
        return this.tranTypeMasterService.getAllTranType();
    }


}
