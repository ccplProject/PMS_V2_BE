import { Controller, Get, Post, Body, Param, Request } from '@nestjs/common';
import { MSTPROJECTITEMHEAD } from 'src/entity/MSTPROJECTITEMHEAD.entity';
import { PaginationDto } from 'src/pagination/pagination.dto';
import { Pagination } from './item-head-pagination/pagination';
import { ItemHeadService } from './item-head.service'

@Controller('item-head')
export class ItemHeadController {

    constructor(private itemHeadService: ItemHeadService) { }

    @Get('/allItemHead')
    getAllItemHead() {
        return this.itemHeadService.getAllItemHead();
    }


    @Post('/insert')
    insert(@Body() data) {
        return this.itemHeadService.insert(data)
    }

    @Post('/update')
    update(@Body() data) {
        return this.itemHeadService.update(data)
    }

    @Get('/edit/:CODE')
    edit(@Param() CODE) {
        return this.itemHeadService.edit(CODE)
    }

    @Get('data')
    loadtabledata() {
        return this.itemHeadService.loadtabledata()
    }
}
