import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ProjectReportsService } from './project-reports.service';

@Controller('project-reports')
export class ProjectReportsController {
    constructor(private _service: ProjectReportsService) { }

    @Post('/sixMonthinsert')
    insertSixMonthReport(@Body() data) {
        return this._service.insertSixMonthReport(data);
    }

    @Post('/yearlyInsert')
    insertYearlyReport(@Body() data) {
        return this._service.insertYearlyReport(data);
    }

    @Post('/midtermInsert')
    insertMidTermReport(@Body() data) {
        return this._service.insertMidTermReport(data);
    }

    @Post('/finalInsert')
    insertFinalReport(@Body() data) {
        return this._service.insertFinalReport(data);
    }

    @Get('/completionStatus/:TRAN_NO')
    getProjectCompletionStatus(@Param('TRAN_NO') tranNo: string) {
        return this._service.getProjectCompletionStatus(Number(tranNo));
    }

    @Get('/finalReport/:TRAN_NO')
    getFinalReportByTran(@Param('TRAN_NO') tranNo: string) {
        return this._service.getFinalReportByTran(Number(tranNo));
    }

    @Post('/completionList')
    getCompletionReportList(@Body() body: { empCode?: number; deptCode?: number; roleCode?: number }) {
        return this._service.getCompletionReportList(body);
    }
}
