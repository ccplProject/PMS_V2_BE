import { Body, Controller, Get, Param, Post, Put, Request, UseGuards } from '@nestjs/common';
import { ApproverGuard, ApproverRoles } from '../../auth/approver.guard';
import { ItemPurchaseService } from './item-purchase.service'
import { Pagination } from './item-pagination/pagination';
import { PaginationDto } from 'src/pagination/pagination.dto';
import { REQUESTITEMPURCHASEPERMISSION } from '../../entity/REQUESTITEMPURCHASEPERMISSION.entity';
import { ASACTUALITEMPURCHASE } from 'src/entity/ASACTUALITEMPURCHASE.entity';
import { TRNPMSPROPOSAL } from 'src/entity/TRNPMSPROPOSAL.entity';
@Controller('item-purchase')
export class ItemPurchaseController {
    constructor(private service: ItemPurchaseService) { }

    //status code 1 with emp code datatable api
    @Post('/statusOneEmp')
    async statusCodeOneDataEmpCode(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION>> {
        return await this.service.statusCodeOneDataEmpCode({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    //status code 1 datatable api
    @Post('/statusOne')
    async statusCodeOneData(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION>> {
        return await this.service.statusCodeOneData({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Post('/statusOneFinance')
    async financeActualPending(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<any>> {
        return await this.service.financeActualPending({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,
        });
    }

    @Post('/statusOneAS')
    async statusCodeOneDataAS(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION>> {
        return await this.service.statusCodeOneDataAS({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    @Post('/statusOnechannel')
    async statusCodeOneDatachannel(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION>> {
        return await this.service.statusCodeOneDatachannel({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Post('/statusCodeZeroDataChannel')
    async statusCodeZeroDataChannel(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION>> {
        return await this.service.statusCodeZeroDataChannel({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Post('/statusCodeZeroSuperident')
    async statusCodeZeroSuperident(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION>> {
        return await this.service.statusCodeZeroSuperident({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    //status code 2 datatable api
    @Post('/statusTwo')
    async statusCodeTwoData(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION>> {
        return await this.service.statusCodeTwoData({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    //status code 0 with emp code datatable api
    @Post('/statusZeroEmp')
    async statusCodeZeroDataEmpCode(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION>> {
        return await this.service.statusCodeZeroDataEmpCode({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }


    //status code 0 datatable api
    @Post('/statusZero')
    async statusCodeZeroData(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION>> {
        return await this.service.statusCodeZeroData({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Post('/statusTwoTable')
    async statusCodetwoData(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION>> {
        return await this.service.statusCodetwoData({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Post('/statusZeroTable')
    async statusCodeZeroTable(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION>> {
        return await this.service.statusCodeZeroTable({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Post('/statusZeroHOD')
    async hodasdata(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION>> {
        return await this.service.hodasdata({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }


    @Post('/statusZeroHOD1')
    async hodasdata1(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION>> {
        return await this.service.hodasdata1({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }



    //actual item Purchase insertion
    @Post('/actualItemPurchase')
    insertItemPurchase(@Body() data) {
        return this.service.insertItemPurchase(data)
    }

    @Post('/insert')
    insert(@Body() data) {
        return this.service.insert(data)
    }

    @Post('/update')
    update(@Body() data) {
        return this.service.update(data)
    }


    @Put('/hodItemupdate')
    updateItemHod(@Body() data) {
        return this.service.updateItemHod(data);
    }

    @Put('/updateItem')
    updateItem(@Body() data) {
        return this.service.updateItem(data);
    }


    @Put('/techItemupdate')
    updateItemTech(@Body() data) {
        return this.service.updateItemTech(data);
    }

    @Put('/actualItemPurUpdate')
    updateActualItemPurchase(@Body() data) {
        return this.service.updateActualItemPurchase(data);
    }


    // OLD (no approver check):
    // @Post('/ChannelItem')
    // insertIntoItemChannel(@Body() data) {
    //     return this.service.insertIntoItemChannel(data)
    // }
    // @Post('/ChannelItem1')
    // insertIntoItemChannel1(@Body() data) {
    //     return this.service.insertIntoItemChannel1(data)
    // }

    // NEW: same as travel approve/reject - checks the caller really holds the role in body.Priority
    // and that body.EMP_CODE is the logged-in user. APPROVER_CHECK=warn (default, log only) | enforce | off
    @UseGuards(ApproverGuard)
    @Post('/ChannelItem')
    insertIntoItemChannel(@Body() data) {
        return this.service.insertIntoItemChannel(data)
    }

    @UseGuards(ApproverGuard)
    @Post('/ChannelItem1')
    insertIntoItemChannel1(@Body() data) {
        return this.service.insertIntoItemChannel1(data)
    }

    @Get('/item:TRAN_NO')
    checkStatusCodeOneWithTranNo(@Param('TRAN_NO') TRAN_NO) {
        return this.service.getDataByTranNo(TRAN_NO)
    }

    @Get('/getItemdata/:TRAN_NO')
    async getItemdata(@Param('TRAN_NO') TRAN_NO) {
        return await this.service.getItemdata(TRAN_NO);

    }

    @Get('/allgetChannelApproveData/:TRAN_NO')
    getChannelApproveData(@Param('TRAN_NO') TRAN_NO) {
        return this.service.getChannelApproveData(TRAN_NO);

    }

    @UseGuards(ApproverGuard) // APPROVER_CHECK=warn|enforce|off
    @Post('approveFinance')
    async approveFinance(@Request() request, @Body() data) {
        return await this.service.approveFinance(data);
    }

    @UseGuards(ApproverGuard)
    @Post('rejectFinance')
    async rejectFinance(@Request() request, @Body() data) {
        return this.service.rejectFinance(data);
    }

    @ApproverRoles(7) // HOD
    @UseGuards(ApproverGuard)
    @Post('approveASHOD')
    async approveASHOD(@Request() request, @Body() data) {
        return this.service.approveASHOD(data);
    }

    @Get('edit/:TRAN_NO')
    async edit(@Param() TRAN_NO): Promise<REQUESTITEMPURCHASEPERMISSION[]> {
        return this.service.edit(TRAN_NO)
    }

    @Get('editasactual/:TRAN_NO')
    async editasactual(@Param() TRAN_NO): Promise<ASACTUALITEMPURCHASE[]> {
        return this.service.editasactual(TRAN_NO)
    }

    @Post('/statusTwoEmp')
    async statusCodetwoDataEmpCode(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION>> {
        return await this.service.statusCodetwoDataEmpCode({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }


    @Get('/getasactualitempurchaseAttach')
    getasactualitempurchaseAttach() {
        return this.service.getasactualitempurchaseAttach();

    }

    // //status code 2 with empcode datatable api
    // @Post('/statusTwoEmp')
    // async statusCodeTwoDataEmpCode(@Request() request, @Body() dataTableParameters: PaginationDto
    // ): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION>> {
    //     return await this.service.statusCodeTwoDataEmpCode({
    //         limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
    //         page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
    //         filterData: dataTableParameters.filterData,

    //     });
    // }

}
