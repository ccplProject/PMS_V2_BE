import { Body, Controller, Request, Get, Param, Post } from '@nestjs/common';
import { MSTALLOWANCE } from 'src/entity/MSTALLOWANCE.entity';
import { PaginationDto } from 'src/pagination/pagination.dto';
import { Pagination } from './allowance-pagination/pagination';
import { AllowanceService } from './allowance.service'

@Controller('allowance')
export class AllowanceController {
    constructor(private allowanceService: AllowanceService) { }

    @Get('/allAllowance')
    getAllAllowance() {
        return this.allowanceService.getAllAllowance();
    }

    @Post('/insert')
    insert(@Body() data) {
        return this.allowanceService.insert(data)
    }

    @Post('/update')
    update(@Body() data) {
        return this.allowanceService.update(data)
    }

    @Get('/edit/:CODE')
    edit(@Param() CODE) {
        return this.allowanceService.edit(CODE)
    }

    @Get('data')
    loadtabledata() {
        return this.allowanceService.loadtabledata()
    }
}
