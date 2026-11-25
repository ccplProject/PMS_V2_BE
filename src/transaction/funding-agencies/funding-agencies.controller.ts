import { Body, Controller, Get, Param, Post, Put, Request } from '@nestjs/common';
import { FundingAgenciesService } from './funding-agencies.service'
import { Pagination } from './funding-agenciespagination/pagination';
import { PaginationDto } from 'src/pagination/pagination.dto';
import { TRNPMSPROPOSALFUNDINGAGENCIES } from '../../entity/TRNPMSPROPOSALFUNDINGAGENCIES.entity';
import { Pagination1 } from './sanctionBudget/pagination';
import { TRNPMSPROPOSALPSANCTIONBUDGET } from 'src/entity/TRNPMSPROPOSALPSANCTIONBUDGET.entity';
@Controller('funding-agencies')
export class FundingAgenciesController {
    constructor(
        private formService: FundingAgenciesService,
    ) { }

    @Post('/insert')
    insert(@Request() request, @Body() data) {
        return this.formService.insert(data)
    }

    //status code 2 datatable api
    @Post('/statusZero')
    async statusCodeZeroData(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSALFUNDINGAGENCIES>> {
        return await this.formService.statusCodeZeroData({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Post('/hodstatuszero')
    async hodstatuszero(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSALFUNDINGAGENCIES>> {
        return await this.formService.hodstatuszero({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }


    @Post('/hodstatusone')
    async hodstatusone(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSALFUNDINGAGENCIES>> {
        return await this.formService.hodstatusone({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Post('/statusZeroEMP')
    async statusCodeZeroDataEMP(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSALFUNDINGAGENCIES>> {
        return await this.formService.statusCodeZeroDataEMP({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    //status code 2 datatable api
    @Post('/statusTwo')
    async statusCodeTwoData(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSALFUNDINGAGENCIES>> {
        return await this.formService.statusCodeTwoData({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    
    //status code 1 datatable api
    @Post('/statusOne')
    async statusCodeOneData(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSALFUNDINGAGENCIES>> {
        return await this.formService.statusCodeOneData({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
  @Post('/statusThreeEmp')
    async statusCodeThreeData(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSALFUNDINGAGENCIES>> {
        return await this.formService.statusCodeThreeData({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Get('/pendinfundagency')
    pendinfundagency() {
        return this.formService.pendinfundagency()
    }

    @Get('/approvefundagency')
    approvefundagency() {
        return this.formService.approvefundagency()
    }

    @Get('/tranzero/:TRAN_NO')
    checkStatusCodeOneWithTranNo(@Param() TRAN_NO) {
        return this.formService.checkStatusCodeZeroWithTranNo(TRAN_NO)
    }

    @Get('/tran/')
    StatusCode() {
        return this.formService.StatusCode()
    }


    @Get('/oneStatus')
    checkStatusCodeOne() {
        return this.formService.checkStatusCodeOne()
    }


    @Post('/hodstatusTwo')
    hodstatusTwo(@Body() data) {
        return this.formService.hodstatusTwo(data)

    }

}
