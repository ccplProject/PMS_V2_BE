import { Controller, Get, Post, Body, Param, Request } from '@nestjs/common';
import { PurchaseModesService } from './purchase-modes.service'
import { MSTPURCHASEMODES } from 'src/entity/MSTPURCHASEMODES.entity';
import { Pagination } from './purchase-mode-pagination/pagination';
import { PaginationDto } from 'src/pagination/pagination.dto';

@Controller('purchase-modes')
export class PurchaseModesController {
    constructor(private purchaseModesService: PurchaseModesService) { }

    @Get('/allPurchaseModes')
    getAllPurchaseModes() {
        return this.purchaseModesService.getAllPurchaseModes();
    }

    @Post('insert')
    async addProposal(@Body() data) {
        return this.purchaseModesService.insert(data);
    }

    @Post('/update')
    update(@Body() data) {
        return this.purchaseModesService.update(data)
    }

    @Get('/edit/:CODE')
    edit(@Param() CODE) {
        return this.purchaseModesService.edit(CODE)
    }

    @Get('data')
    loadtabledata() {
        return this.purchaseModesService.loadtabledata()
    }

}
