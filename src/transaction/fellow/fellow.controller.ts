import { Body, Controller, Get, Param, Post, Put, Request, UseGuards } from '@nestjs/common';
import { ApproverGuard } from '../../auth/approver.guard';
import { PaginationDto } from 'src/pagination/pagination.dto';
import { Pagination } from './pagination/pagination';
import { FellowService } from './fellow.service';
import { MSTFELLOW } from '../../entity/MSTFELLOW.entity'
import { Pagination1 } from './paymentpagination/pagination';
import { FELLOWPAYMENT } from 'src/entity/FELLOWPAYMENT.entity';
import { Pagination2 } from './paginationres/pagination';
@Controller('fellow')
export class FellowController {
    constructor(private _service: FellowService) { }

    //load data
    @Post()
    async load(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<any>> {
        return await this._service.load({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    @Post('/loadpendingchannel')
    async loadpendingchannel(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<any>> {
        return await this._service.loadpendingchannel({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    @Post('/loadpendingchannelEmp')
    async loadpendingchannelEmp(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<any>> {
        return await this._service.loadpendingchannelEmp({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Post('/statusZero/EMP')
    async statusCodeZeroDataEMP(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<MSTFELLOW>> {
        return await this._service.statusCodeZeroDataEMP({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Post('/statusZero')
    async statusZero(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<MSTFELLOW>> {
        return await this._service.statusZero({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Post('/statusZeroTable')
    async statusZeroTable(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<MSTFELLOW>> {
        return await this._service.statusZeroTable({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }


    @Post('/statusZeroSuperintendent')
    async statusZeroSuperintendent(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<MSTFELLOW>> {
        console.log("hello");   
        return await this._service.statusZeroSuperintendent({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Post('/statusZeroHOD')
    async statusZeroHOD(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<MSTFELLOW>> {
        return await this._service.statusZeroHOD({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }


      @Post('/statusOneHOD')
    async statusOneHOD(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<MSTFELLOW>> {
        return await this._service.statusOneHOD({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    //status code 1 datatable api
    @Post('/statusTwo')
    async statusTwo(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<any>> {
        return await this._service.statusTwo({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    //status code 1 datatable api
    @Post('/statusOne')
    async statusOne(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<any>> {
        return await this._service.statusOne({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    @Post('/payment')
    async payment(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<any>> {
        return await this._service.payment({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Post('/Nextpayment')
    async Nextpayment(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<any>> {
        return await this._service.Nextpayment({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    @Post('/resignation')
    async resignation(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination2<any>> {
        return await this._service.resignation({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    @Post('/resignationEmp')
    async resignationEmp(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination2<any>> {
        return await this._service.resignation({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Post('/statusOneEMP')
    async statusOneEMP(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<any>> {
        return await this._service.statusOneEMP({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Post('/insert')
    insertFollow(@Body() data) {
        this._service.insert(data);
    }

    //update fellow
    @Put('/update')
    updateFellow(@Body() data) {
        return this._service.updateFellow(data);
    }

    @Put('/updateFellowTable')
    updateFellowTable(@Body() data) {
        return this._service.updateFellowTable(data);
    }

    //update fellow
    @Put('/updateFellowHOD')
    updateFellowHOD(@Body() data) {
        return this._service.updateFellowHOD(data);
    }

    //update fellow
    @Put('/fellowUpdate')
    updatemstFellow(@Body() data) {
        return this._service.updatemstFellow(data);
    }
    @Post('/resfellowUpdate')
    resfellowUpdate(@Body() data) {
        return this._service.resfellowUpdate(data);
    }

    //insert into fellow channel
    @Post('/updateDeptFellow')
    updateDeptFellow(@Body() data) {
        return this._service.updateDeptFellow(data)
    }
    
    @Post('/updateFianaceFellow')
    updateFianaceFellow(@Body() data) {
        return this._service.updateFianaceFellow(data)
    }

    //insert into fellow channel
    @UseGuards(ApproverGuard) // APPROVER_CHECK=warn|enforce|off
    @Post('/approveFellowChannel')
    approveFellowChannel(@Body() data) {
        return this._service.approveFellowChannel(data)
    }

    //insert into fellow channel
    @UseGuards(ApproverGuard)
    @Post('/rejectFellowChannel')
    rejectFellowChannel(@Body() data) {
        return this._service.rejectFellowChannel(data)
    }

    //insert into fellow resignation
    @Post('/resignFellow')
    insertFellowResign(@Body() data) {
        return this._service.insertFellowResign(data)
    }

    //insert into fellow resignation
    @Post('/paymentFellow')
    insertFellowPaymentI(@Body() data) {
        return this._service.insertFellowPaymentI(data)
    }

    @Get('/AllownaceFellow')
    getFellowAllowanceList() {
        return this._service.getFellowAllowanceList()
    }

    @Put('/mstFellowUpdate')
    updateFellowDetails(@Body() data) {
        return this._service.updateFellowDetails(data)
    }

    @Get('edit/:CODE')
    async edit(@Param() CODE): Promise<MSTFELLOW> {
        return this._service.edit(CODE)
    }
    @Get('editfirstpaymrnt/:FELLOW_ID')
    async editfirstpaymrnt(@Param() FELLOW_ID): Promise<FELLOWPAYMENT[]> {
        return this._service.editfirstpaymrnt(FELLOW_ID)
    }
    @Get('gettranFellow/:TRAN_NO')
    async gettranFellow(@Param() TRAN_NO): Promise<FELLOWPAYMENT[]> {
        return this._service.gettranFellow(TRAN_NO)
    }

    @Get('/allgetChannelApproveData/:FELLOW_ID')
    getChannelApproveData(@Param() FELLOW_ID) {
        return this._service.getChannelApproveData(FELLOW_ID);

    }
}
