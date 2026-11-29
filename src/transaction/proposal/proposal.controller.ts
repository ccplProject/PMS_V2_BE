import { Body, Controller, Get, Param, Post, Put, Request, UseGuards } from '@nestjs/common';
import { ApproverGuard } from '../../auth/approver.guard';
import { TRNPMSPROPOSAL } from 'src/entity/TRNPMSPROPOSAL.entity';
import { TRNPMSPROPOSALCHANNEL } from 'src/entity/TRNPMSPROPOSALCHANNEL.entity';
import {CHECKCHANNELPRIORITY} from 'src/entity/CHECKCHANNELPRIORITY.entity'
import { PaginationDto } from 'src/pagination/pagination.dto';
import { Pagination1 } from './channel-pagination/pagination';
import { proposalDTO } from './dto/proposal.dto';
import { Pagination } from './proposal-pagination/pagination';
import { ProposalService } from './proposal.service'
@Controller('proposal')
export class ProposalController {

    constructor(private proposalService: ProposalService) { }

    @Post('insertProposal')
    async addProposal(@Request() request, @Body() data) {
        return this.proposalService.addProposal(data);
    }

    @UseGuards(ApproverGuard) // APPROVER_CHECK=warn|enforce|off (default warn = log only)
    @Post('approve')
    async approve(@Request() request, @Body() data) {
        return this.proposalService.approve(data);
    }

    @UseGuards(ApproverGuard)
    @Post('reject')
    async reject(@Request() request, @Body() data) {
        return this.proposalService.reject(data);
    }

    // @Put('updateProposal')
    // async updateProposal(@Request() request, @Body() data) {
    //     return this.proposalService.updateProposal(data);
    // }

    @Put('/update')
    update(@Body() proposal: proposalDTO) {
        return this.proposalService.updateProposal(proposal);
    }

    @Put('/allocateupdate')
    allocatechannelApproval(@Body() data) {
        return this.proposalService.allocatechannelApproval(data);
    }

    @Put('/allocatechannelApprovalTable')
    allocatechannelApprovalTable(@Body() data) {
        return this.proposalService.allocatechannelApprovalTable(data);
    }

    @Put('/approveRejectHOD')
    approveRejectHOD(@Body() data) {
        return this.proposalService.approveRejectHOD(data);
    }


    //load data
    @Post()
    async load(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSAL>> {
        return await this.proposalService.load({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    @Post('loadPendingHod')
    async loadPendingHod(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSAL>> {
        return await this.proposalService.loadPendingHod({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    @Post('loadApprovedRejectHod')
    async loadApprovedRejectHod(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSAL>> {
        return await this.proposalService.loadApprovedRejectHod({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    @Post('loadtabledata')
    async loadtabledata(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSAL>> {
        return await this.proposalService.loadtabledata({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    @Post('loadtableApproveReject')
    async loadtableApproveReject(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSAL>> {
        return await this.proposalService.loadtableApproveReject({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
@Post('loadrejectDept')
async loadrejectDept(
    @Request() request,
    @Body() dataTableParameters: PaginationDto
): Promise<Pagination<TRNPMSPROPOSAL>> {

    return await this.proposalService.loadrejectDept({
        limit: Object.prototype.hasOwnProperty.call(request.query, 'limit')
            ? request.query.limit
            : dataTableParameters.length,

        page: Object.prototype.hasOwnProperty.call(request.query, 'page')
            ? request.query.page
            : dataTableParameters.start,

        filterData: dataTableParameters.filterData, // EMP_CODE
        DeptCode: dataTableParameters.DeptCode,     // DPT_CODE
        TableCode: dataTableParameters.TableCode    // DEPARTMENT_ALLOCATED_TABLE (Clerk EMP_CODE)
    });
}
    @Post('loadrejecthod')
    async loadrejecthod(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSAL>> {
        return await this.proposalService.loadrejecthod({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,
            DeptCode: dataTableParameters.DeptCode

        });
    }

    @Post('emp')
    async load1(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSAL>> {
        return await this.proposalService.load1({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,
            includeAll: dataTableParameters.includeAll,

        });
    }

    @Post('loadrejectDeptEmp')
    async loadrejectDeptEmp(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSAL>> {
        return await this.proposalService.loadrejectDeptEmp({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Get('/allPendingApproval')
    getAllPendingApproval() {
        return this.proposalService.getAllPendingApproval();
    }

    @Get('/allgetChannelApproveData/:TRAN_NO')
    getChannelApproveData(@Param() TRAN_NO) {
        return this.proposalService.getChannelApproveData(TRAN_NO);

    }
    @Get('/allgetChannelPriorityData/:TRAN_NO')
    async getChannelPriorityData(@Param() TRAN_NO) {
        return this.proposalService.getChannelPriorityData(TRAN_NO);

    }

    @Get('edit/:TRAN_NO')
    async edit(@Param() TRAN_NO): Promise<TRNPMSPROPOSAL> {
        return this.proposalService.edit(TRAN_NO)
    }

    @Get('editCheck/:TRAN_NO')
    async editCheck(@Param() TRAN_NO): Promise<TRNPMSPROPOSAL> {
        return this.proposalService.editCheck(TRAN_NO)
    }



    @Post('/alloChannel')
    async loadAlloChannel(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSAL>> {
        return await this.proposalService.loadAlloChannel({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,
        });
    }
    @Post('/alloChannelEmp')
    async loadAlloChannelEmp(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSAL>> {
        return await this.proposalService.loadAlloChannelEmp({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    @Post('/alloChannelEmpTravel')
    async loadAlloChannelEmpTravel(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSAL>> {
        return await this.proposalService.loadAlloChannelEmpTravel({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    // @Post('/alloChannelEmpOther')
    // async loadAlloChannelEmpOther(@Request() request, @Body() dataTableParameters: PaginationDto
    // ): Promise<Pagination<TRNPMSPROPOSAL>> {
    //     return await this.proposalService.loadAlloChannelEmpOther({
    //         limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
    //         page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
    //         filterData: dataTableParameters.filterData,

    //     });
    // }


    @Post('/departmentApprove')
    async checkDepartmentApprov(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSAL>> {
        return await this.proposalService.checkDepartmentApprov({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    @Post('/departmentApproveEMP')
    async checkDepartmentApprovEMP(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSAL>> {
        return await this.proposalService.checkDepartmentApprovEMP({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    // checkDepartmentApprov() {
    //     return this.proposalService.checkDepartmentApprov()
    // }


    @Get('/oneStatus')
    checkStatusCodeOne() {
        return this.proposalService.checkStatusCodeOne()
    }


    @Get('/twoStatus')
    checkStatusCodeTwo() {
        return this.proposalService.checkStatusCodeTwo()
    }

    @Get('/tranone:TRAN_NO')
    checkStatusCodeOneWithTranNo(@Param() TRAN_NO) {
        return this.proposalService.checkStatusCodeOneWithTranNo(TRAN_NO)
    }

    @Get('/traTwo:TRAN_NO')
    checkStatusCodeTwoWithTranNo(@Param() TRAN_NO) {
        return this.proposalService.checkStatusCodeTwoWithTranNo(TRAN_NO)
    }


    //status code 2 datatable api
    @Post('/statusTwo')
    async statusCodeTwoData(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSAL>> {
        return await this.proposalService.statusCodeTwoData({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    //status code 1 datatable api
    @Post('/statusOne')
    async statusCodeOneData(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSAL>> {
        return await this.proposalService.statusCodeOneData({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    //funding Ageny status 0 datatable api
    @Post('/fundingStatusZero')
    async fundingAgencyZeroData(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSAL>> {
        return await this.proposalService.fundingAgencyZeroData({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    //funding Ageny status 2 datatable api
    @Post('/fundingStatusTwo')
    async fundingAgencyTwoData(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSAL>> {
        return await this.proposalService.fundingAgencyTwoData({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    @Post('/fundingStatusTwoEMP')
    async fundingAgencyTwoDataEMP(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSAL>> {
        return await this.proposalService.fundingAgencyTwoDataEMP({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    //funding Ageny status 1 datatable api
    @Post('/fundingStatusOne')
    async fundingAgencyOneData(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSAL>> {
        return await this.proposalService.fundingAgencyOneData({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Post('/channelReject')
    async loadRejectForChannel(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination1<TRNPMSPROPOSALCHANNEL>> {
        return await this.proposalService.loadRejectForChannel({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,
            TableCode: dataTableParameters.TableCode,

        });
    }
    @Post('/hodReject')
    async loadRejectForhod(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSAL>> {
        return await this.proposalService.loadRejectForhod({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    @Post('/channelRejectEMP')
    async loadRejectForChannelEMP(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination1<TRNPMSPROPOSALCHANNEL>> {
        return await this.proposalService.loadRejectForChannelEMP({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }


    @Post('/channelPending')
    async loadPendingChannel(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination1<TRNPMSPROPOSALCHANNEL>> {
        return await this.proposalService.loadPendingChannel({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }



    @Get('/ChannelApprov')
    checkChannelApprov() {
        return this.proposalService.checkChannelApprov()
    }


    @Post('/loadPendingHodApprove')
    async loadPendingHodApprove(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSAL>> {
        return await this.proposalService.loadPendingHodApprove({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Post('loadtabledataApprove')
    async loadtabledataApprove(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSAL>> {
        return await this.proposalService.loadtabledataApprove({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Get('excel')
    async excelData() {
        return await this.proposalService.excelData()
    }

   @Get('getApprovedLastPriority/:TRAN_NO')
async getApprovedLastPriority(
  @Param('TRAN_NO') TRAN_NO: number
): Promise<any> {
  return await this.proposalService.getApprovedLastPriority(Number(TRAN_NO));
}

    @Get('piList')
    async getPiDirectory() {
        return await this.proposalService.getPiDirectory();
    }

    @Get('piHistory/:empCode')
    async getPiAllHistoryByParam(@Param('empCode') empCode: number) {
        return await this.proposalService.getPiAllHistory(Number(empCode));
    }

    @Post('piHistory')
    async getPiAllHistory(@Body() body: { empCode?: number; empName?: string }) {
        return await this.proposalService.getPiAllHistory(body?.empCode, body?.empName);
    }

    @Post('progressList')
    async getProgressList(@Body() body: { roleCode?: number; empCode?: number; deptCode?: number }) {
        return await this.proposalService.getProgressList(body || {});
    }

}
