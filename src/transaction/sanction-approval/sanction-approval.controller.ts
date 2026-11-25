import { Controller, Put, Body, Request, Post, Get } from '@nestjs/common';
import { TRNPMSPROPOSAL } from 'src/entity/TRNPMSPROPOSAL.entity';
import { PaginationDto } from 'src/pagination/pagination.dto';
import { Pagination } from '../proposal/proposal-pagination/pagination';
import { SanctionApprovalService } from './sanction-approval.service'

@Controller('sanction-approval')
export class SanctionApprovalController {
    constructor(private formService: SanctionApprovalService) { }

    @Put('/update')
    update(@Request() request, @Body() data) {
        return this.formService.update(data);
    }

    @Put('/updateHOD')
    updateHOD(@Request() request, @Body() data) {
        return this.formService.updateHOD(data);
    }

    //status code 2 datatable api
    @Post('/statusZero')
    async statusCodeOneData(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSAL>> {
        return await this.formService.statusCodeOneData({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    //status code 2 datatable api
    @Post('/statusZerocash')
    async statusCodeOneDataCash(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSAL>> {
        return await this.formService.statusCodeOneDataCash({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,
        });
    }

    @Post('/statusZero/EMP')
    async statusCodeOneDataEMP(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSAL>> {
        return await this.formService.statusCodeOneDataEMP({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Post('/getItemHead')
    getItemHead(@Body() data) {
        return this.formService.getItemHead(data);
    }

}
