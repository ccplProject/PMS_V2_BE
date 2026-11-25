import { Body, Controller, Get, Param, Post, Put, Request } from '@nestjs/common';
import { PaginationDto } from 'src/pagination/pagination.dto';
import { PageMappingService } from './page-mapping.service';
import { Pagination } from './page-mapping-pagination/pagination';
import { PAGEDOCMAPPING } from 'src/entity/PAGEDOCMAPPING.entity';

@Controller('page-mapping')
export class PageMappingController {
    constructor(private _service: PageMappingService) { }

    //load data
    @Post()
    async load(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<PAGEDOCMAPPING>> {
        return await this._service.load({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    //insert 
    @Post('/insert')
    insert(@Body() data) {
        return this._service.insert(data);
    }

    //For append single row data
    @Get('/getData/')
    getAllData() {
        return this._service.getAllData()
    }
    //For append single row data
    @Get(':CODE')
    async edit(@Param() CODE): Promise<PAGEDOCMAPPING> {
        return this._service.edit(CODE)
    }

    //Updation
    @Put('/update')
    update(@Body() data) {
        return this._service.update(data);
    }
}
