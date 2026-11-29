import { Body, Controller, Get, Param, Post, Request } from '@nestjs/common';
import { MSTCOMMDEPARTMENT } from 'src/entity/MSTCOMMDEPARTMENT.entity';
import { MSTEMPROLEDEFINE } from 'src/entity/MSTEMPROLEDEFINE.entity';
import { MSTFUNDINGAGENCY } from 'src/entity/MSTFUNDINGAGENCY.entity';
import { MSTSCHEME } from 'src/entity/MSTSCHEME.entity';
import { TRNPMSPROPOSAL } from 'src/entity/TRNPMSPROPOSAL.entity';
import { PaginationDto } from 'src/pagination/pagination.dto';
import { DashboardService } from './dashboard.service'
import { Pagination1 } from './department-pagination/pagination';
import { Pagination } from './funding-agency-pagination/pagination';
import { Pagination3 } from './pi-pagination/pagination';
import { Pagination4 } from './proposal-pagination/pagination';
import { Pagination2 } from './scheme-pagination/pagination';

@Controller('dashboard')
export class DashboardController {
    constructor(private service: DashboardService) { }
    //total projects
    @Post('/allProjectsEmp')
    totalProjectEmp(@Body() data) {
        return this.service.totalProjectEmp(data)
    }

    @Post('/allProjectsHod')
    totalProjectHOD(@Body() data) {
        return this.service.totalProjectHOD(data)
    }

    @Post('/allProjectsTable')
    totalProjectTable(@Body() data) {
        return this.service.totalProjectTable(data)
    }

    // NEW (read-only): pending items by age (for the management dashboard)
    @Post('/aging')
    aging() {
        return this.service.aging()
    }

    @Post('/allProjectsChannel')
    totalProjectChannel(@Body() data) {
        return this.service.totalProjectChannel(data)
    }

    //tech committee
    @Post('/techComittee')
    techComittee(@Body() data) {
        return this.service.techComittee(data)
    }

    //finance dept
    @Post('/finance')
    financeDept(@Body() data) {
        return this.service.financeDept(data)
    }

    //finance dept
    @Post('/projectDept')
    projectDept(@Body() data) {
        return this.service.projectDept(data)
    }

 
    @Post('/loadFunding1/')
    loadFunding1(@Body() mem) {
        return this.service.loadFunding1(mem);
    }

    @Get('/loadFunding/')
    loadFunding() {
        return this.service.loadFunding();
    }
    @Get('/department')
    load1() {
        return this.service.load1();
    }


    @Get('/scheme')
    load2() {
        return this.service.load2();
    }

    @Get('/pi')
    load3() {
        return this.service.load3();
    }

    @Get('/GrantFunding')
    loadFundingGrant() {
        return this.service.loadFundingGrant();
    }


    @Get('/Grantdepartment')
    loadDepartmentGrant() {
        return this.service.loadDepartmentGrant();
    }


    @Get('/GrantScheme')
    loadSchemeGrant() {
        return this.service.loadSchemeGrant();
    }

    @Get('/GrantPI')
    loadPIGrant() {
        return this.service.loadPIGrant();
    }


    @Get('/Project1')
    loadProject1() {
        return this.service.loadProject1();
    }

    @Get('/loginApprovalReport')
    loginApprovalReport() {
        return this.service.loginApprovalReport();
    }
}
