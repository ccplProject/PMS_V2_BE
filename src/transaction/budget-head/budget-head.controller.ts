import { Body, Controller, Get, Param, Post, Put, Request } from '@nestjs/common';
import { TRNPMSPROPOSAL } from 'src/entity/TRNPMSPROPOSAL.entity';
import { TRNPMSPROPOSALBUDGETHEAD } from 'src/entity/TRNPMSPROPOSALBUDGETHEAD.entity';
import { TRNPMSPROPOSALBUDGETHEADI } from 'src/entity/TRNPMSPROPOSALBUDGETHEADI.entity';
import { TRNPMSPROPOSALPROPOSEDBUDGET } from 'src/entity/TRNPMSPROPOSALPROPOSEDBUDGET.entity';
import { TRNPMSPROPOSALPSANCTIONBUDGET } from 'src/entity/TRNPMSPROPOSALPSANCTIONBUDGET.entity';
import { PaginationDto } from 'src/pagination/pagination.dto';
import { Pagination } from './budget-head-pagination/pagination';
import { BudgetHeadService } from './budget-head.service'
import { Pagination1 } from './budget-headi-pagination/pagination';
import { Pagination2 } from './proposal-pagination/pagination';

@Controller('budget-head')
export class BudgetHeadController {
    constructor(private formService: BudgetHeadService) { }

    // Admin configuration: scheme -> default budget head (Recurring / Non Recurring)
    @Get('/schemeBudgetHeads')
    getSchemeBudgetHeads() {
        return this.formService.getSchemeBudgetHeads()
    }

    @Get('/schemeBudgetHeadDefaults/:schemeCode')
    getSchemeBudgetHeadDefaults(@Param('schemeCode') schemeCode: string) {
        return this.formService.getSchemeBudgetHeadDefaults(schemeCode)
    }

    @Post('/schemeBudgetHead')
    saveSchemeBudgetHead(@Body() data) {
        return this.formService.saveSchemeBudgetHead(data)
    }

    @Post('/schemeBudgetHead/delete')
    deleteSchemeBudgetHead(@Body() data) {
        return this.formService.deleteSchemeBudgetHead(data?.CODE)
    }

    @Post('/insertBudget')
    insertBudget(@Request() request, @Body() data) {
        return this.formService.insertBudget(data)
    }

    @Post('/insertReceipt')
    insertReceipt(@Request() request, @Body() data) {
        return this.formService.insertReceipt(data)
    }

    @Post('/insertBankBranch')
    insertBankBranch(@Request() request, @Body() data) {
        return this.formService.insertBankBranch(data)
    }

    @Post('/sanctionBudget')
    insertSanctionBudget(@Request() request, @Body() data) {
        return this.formService.insertSanctionBudget(data)
    }

    @Post('/sanctionBudgetHOD')
    sanctionBudgetHOD(@Request() request, @Body() data) {
        return this.formService.sanctionBudgetHOD(data)
    }

    @Post('/sanctionBudgetTable')
    sanctionBudgetTable(@Request() request, @Body() data) {
        return this.formService.sanctionBudgetTable(data)
    }

    @Post('/sanctionBudgetDept')
    sanctionBudgetDept(@Request() request, @Body() data) {
        return this.formService.sanctionBudgetDept(data)
    }

    @Post('/sanctionBudgettable')
    sanctionBudgettable(@Request() request, @Body() data) {
        return this.formService.sanctionBudgettable(data)
    }

    @Get('/BudgetHead/All')
    async load(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<TRNPMSPROPOSALPROPOSEDBUDGET>> {
        return await this.formService.load({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Post('/BudgetHeadi/All')
    async load1(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination1<TRNPMSPROPOSALBUDGETHEADI>> {
        return await this.formService.load1({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Get('edit/:TRAN_NO')
    async edit(@Param() TRAN_NO): Promise<TRNPMSPROPOSAL> {
        return this.formService.edit(TRAN_NO)
    }

    @Get('checkedit/:TRAN_NO')
    async getcheckBudget(@Param() TRAN_NO): Promise<TRNPMSPROPOSALPSANCTIONBUDGET[]> {
        return this.formService.getcheckBudget(TRAN_NO)
    }

    @Get('checkedit1/:TRAN_NO')
    async getcheckBudget1(@Param() TRAN_NO): Promise<TRNPMSPROPOSALPSANCTIONBUDGET[]> {
        return this.formService.getcheckBudget1(TRAN_NO)
    }

    @Get('getBudgetHead/edit/:TRAN_NO')
    async getBudgetHead(@Param() TRAN_NO): Promise<TRNPMSPROPOSALBUDGETHEAD[]> {
        return this.formService.getBudgetHead(TRAN_NO)
    }

    @Get('getBudgetHeadI/edit/:TRAN_NO')
    async getBudgetHeadI(@Param() TRAN_NO): Promise<TRNPMSPROPOSALBUDGETHEADI[]> {
        return this.formService.getBudgetHeadI(TRAN_NO)
    }

    @Get('getBudget/edit/:TRAN_NO')
    async getBudget(@Param() TRAN_NO): Promise<TRNPMSPROPOSALPROPOSEDBUDGET[]> {
        return this.formService.getBudget(TRAN_NO)
    }

    @Post('loadPendingHodBD')
    async loadPendingHodBD(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination2<TRNPMSPROPOSAL>> {
        return await this.formService.loadPendingHodBD({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }
    @Post('loadPendingDeptBD')
    async loadPendingDeptBD(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination2<TRNPMSPROPOSAL>> {
        return await this.formService.loadPendingDeptBD({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Post('loadPendingTableBD')
    async loadPendingTableBD(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination2<TRNPMSPROPOSAL>> {
        return await this.formService.loadPendingTableBD({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,
        });
    }

    @Post('loadPendingChannelBD')
    async loadPendingChannelBD(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination2<TRNPMSPROPOSAL>> {
        return await this.formService.loadPendingChannelBD({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,
        });
    }

    @Post('loadProjectBD')
    async loadProjectBD(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination2<TRNPMSPROPOSAL>> {
        return await this.formService.loadProjectBD({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,
        });
    }

    // @Get('/loadProject1')
    // loadProject1() {
    //     return this.formService.loadProject1();
    // }
}
