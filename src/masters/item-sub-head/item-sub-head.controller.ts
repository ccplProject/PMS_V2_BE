import { Controller, Get, Param, Post, Body, Request } from '@nestjs/common';
import { MSTPROJECTITEMSUBHEAD } from 'src/entity/MSTPROJECTITEMSUBHEAD.entity';
import { PaginationDto } from 'src/pagination/pagination.dto';
import { Pagination } from './item-sub-head-pagination/pagination';
import { ItemSubHeadService } from './item-sub-head.service';

@Controller('item-sub-head')
export class ItemSubHeadController {

    constructor(private itemSubHeadService: ItemSubHeadService) { }

    @Get('/allItemSubHead/:code')
    getAllItemSubHead(@Param('code') code) {
        return this.itemSubHeadService.getAllItemSubHead(code);
    }

    @Post('/insert')
    insert(@Body() data) {
        return this.itemSubHeadService.insert(data)
    }

    @Post('/update')
    update(@Body() data) {
        return this.itemSubHeadService.update(data)
    }

    @Get('/edit/:CODE')
    edit(@Param() CODE) {
        return this.itemSubHeadService.edit(CODE)
    }

    @Post('data')
    async loadtabledata(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<MSTPROJECTITEMSUBHEAD>> {
        return await this.itemSubHeadService.loadtabledata({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
}
