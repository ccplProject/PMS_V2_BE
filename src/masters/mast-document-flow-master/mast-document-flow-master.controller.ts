import { Body, Controller, Get, Param, Post, Put, Request } from '@nestjs/common';
import { MSTDOCUMENT_FLOW_MASTER } from "../../entity/MSTDOCUMENT_FLOW_MASTER.entity";
import { PaginationDto } from 'src/pagination/pagination.dto';
import { Pagination } from './mast-document-flow-masterpagination/pagination';
import { MastDocumentFlowMasterService } from './mast-document-flow-master.service'

@Controller('mast-document-flow-master')
export class MastDocumentFlowMasterController {
    constructor(private _service: MastDocumentFlowMasterService) { }

    //load data
    @Post()
    async load(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<MSTDOCUMENT_FLOW_MASTER>> {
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
    async edit(@Param() CODE): Promise<MSTDOCUMENT_FLOW_MASTER> {
        return this._service.edit(CODE)
    }

    //Updation
    @Put('/update')
    update(@Body() data) {
        return this._service.update(data);
    }
}
