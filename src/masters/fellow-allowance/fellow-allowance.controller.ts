import { Controller, Get, Param } from '@nestjs/common';
import { FellowAllowanceService } from './fellow-allowance.service'

@Controller('fellow-allowance')
export class FellowAllowanceController {
    constructor(private fellowAllowanceService: FellowAllowanceService) { }

    @Get('/allFellowAllowance/:code')
    getAllFellowAllowance(@Param('code') code) {
        return this.fellowAllowanceService.getAllFellowAllowance(code);
    }

}
