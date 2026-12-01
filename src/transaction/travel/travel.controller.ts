import { Body, Controller, Get, Param, Post, Put, Request, UseGuards } from '@nestjs/common';
import { ApproverGuard, ApproverRoles } from '../../auth/approver.guard';
import { TravelService } from './travel.service'
import { PaginationDto } from 'src/pagination/pagination.dto';
import { Pagination } from './travel-agenciespagination/pagination';
import { REQUESTTRAVELPERMISSION } from '../../entity/REQUESTTRAVELPERMISSION.entity'
import { TRAVELPLANAME } from 'src/entity/NAMETRAVELPLAN.entity';
import { Pagination1 } from './asactualtravel-agenciespagination/pagination';
import { ASACTUALTRAVELESTIMATE } from 'src/entity/ASACTUALTRAVELESTIMATE.entity';
@Controller('travel')
export class TravelController {
    constructor(private service: TravelService) { }

    @Post('/insert')
    insert(@Body() data) {
        return this.service.insert(data)
    }

    @Get('/checkPending/:TRAN_NO')
    async checkPending(@Param('TRAN_NO') TRAN_NO) {
        return this.service.checkPending(TRAN_NO);
    }

    @Get('edit/:TRAN_NO')
    async edit(@Param() TRAN_NO): Promise<REQUESTTRAVELPERMISSION[]> {
        return this.service.edit(TRAN_NO)
    }

    @Get('editasactual/:CODE')
    async editasactual(@Param() CODE): Promise<ASACTUALTRAVELESTIMATE[]> {
        return this.service.editasactual(CODE)
    }

    @Put('/update')
    updatetravel(@Body() data) {
        return this.service.updatetravel(data);
    }

    @Post('/estTravel')
    insertEstimateTravel(@Body() data) {
        return this.service.insertEstimateTravel(data)
    }

    // NEW: PI corrects / completes the actual travel expenses that were pre-created at final approval
    @Put('/updateEstimate')
    updateEstimateTravel(@Body() data) {
        return this.service.updateEstimateTravel(data)
    }

    @Post('/travelPerChannel')
    insertIntoTravelChannel(@Body() data) {
        return this.service.insertIntoTravelChannel(data)
    }

    @Get('/gettraveldata/:CODE')
    gettraveldata(@Param() CODE) {
        return this.service.gettraveldata(CODE);

    }

      @Get('/getasactualtravelAttach')
    getasactualtravelAttach() {
        return this.service.getasactualtravelAttach();

    }
    //status code 0 datatable api
    @Post('/statusZero')
    async statusCodeZeroData(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRAVELPLANAME>> {
        return await this.service.statusCodeZeroData({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    //status code 0 datatable api
    @Post('/statusZeroDept')
    async statusCodeZeroDataDept(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRAVELPLANAME>> {
        return await this.service.statusCodeZeroDataDept({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Post('/statusZeroDept1')
    async statusCodeZeroDataDept1(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRAVELPLANAME>> {
        return await this.service.statusCodeZeroDataDept1({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,
        });
    }
    @Post('/statusZerohod')
    async statusCodeZeroDataHOD(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRAVELPLANAME>> {
        return await this.service.statusCodeZeroDataHOD({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,


            
        });
    }
    @Post('/statusZerohodnew')
    async statusCodeZeroDataHODnew(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRAVELPLANAME>> {
        return await this.service.statusCodeZeroDataHODnew({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Post('/statusCodeZeroDataChannel')
    async statusCodeZeroDataChannel(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRAVELPLANAME>> {
        return await this.service.statusCodeZeroDataChannel({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    @Post('/statusZero/EMP')
    async statusCodeZeroDataEMP(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRAVELPLANAME>> {
        return await this.service.statusCodeZeroDataEMP({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    //status code 0 datatable api
    @Post('/statusTwo')
    async statusCodeTwoData(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRAVELPLANAME>> {
        return await this.service.statusCodeTwoData({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    @Post('/statusTwo/EMP')
    async statusCodeTwoDataEMP(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRAVELPLANAME>> {
        return await this.service.statusCodeTwoDataEMP({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    @Post('/statusTwo/HOD')
    async statusCodeTwoDataHOD(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRAVELPLANAME>> {
        return await this.service.statusCodeTwoDataHOD({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    @Post('/statusTwo/Table')
    async statusCodeTwoDataTable(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRAVELPLANAME>> {
        return await this.service.statusCodeTwoDataTable({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Post('/statusOne')
    async statusCodeOneData(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRAVELPLANAME>> {
        return await this.service.statusCodeOneData({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Post('/statusOneas')
    async statusCodeOneDataas(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRAVELPLANAME>> {
        return await this.service.statusCodeOneDataas({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Post('/statusCodeOneDataasfinance')
    async statusCodeOneDataasfinance(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRAVELPLANAME>> {
        return await this.service.statusCodeOneDataasfinance({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    @Post('/statusOneasactual')
    async statusCodeOneDataasactual(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination1<ASACTUALTRAVELESTIMATE>> {
        return await this.service.statusCodeOneDataasactual({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Post('/statusOne/EMP')
    async statusCodeOneDataEMP(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRAVELPLANAME>> {
        return await this.service.statusCodeOneDataEMP({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Put('/update/channel')
    update(@Body() data) {
        return this.service.update(data);
    }

    @Put('/update/table')
    updatetable(@Body() data) {
        return this.service.updatetable(data);
    }

    @Put('/update/HOD')
    updateHOD(@Body() data) {
        return this.service.updateHOD(data);
    }

    @Post('/allgetChannelApproveData/')
    async getChannelApproveData(@Body() TRAN_NO) {
         return await this.service.getChannelApproveData(TRAN_NO);

    }

    @UseGuards(ApproverGuard) // APPROVER_CHECK=warn|enforce|off
    @Post('approve')
    async approve(@Request() request, @Body() data) {
        return this.service.approve(data);
    }

    @UseGuards(ApproverGuard)
    @Post('reject')
    async reject(@Request() request, @Body() data) {
        return this.service.reject(data);
    }
    @UseGuards(ApproverGuard)
    @Post('approveFinance')
    async approveFinance(@Request() request, @Body() data) {
        return this.service.approveFinance(data);
    }

    @ApproverRoles(7) // HOD
    @UseGuards(ApproverGuard)
    @Post('approveHod')
    async approveHod(@Request() request, @Body() data) {
        return this.service.approveHod(data);
    }

    @UseGuards(ApproverGuard)
    @Post('rejectFinance')
    async rejectFinance(@Request() request, @Body() data) {
        return this.service.rejectFinance(data);
    }

}
