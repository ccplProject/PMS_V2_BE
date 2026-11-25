import { Body, Controller, Get, Param, Post, Put, Request } from '@nestjs/common';
import { ProjectReportsService } from './project-reports.service'
@Controller('project-reports')
export class ProjectReportsController {
    constructor(private _service: ProjectReportsService) { }

    @Post('/sixMonthinsert')
    insertSixMonthReport(@Body() data) {
        this._service.insertSixMonthReport(data);
    }

    @Post('/yearlyInsert') 
    insertYearlyReport(@Body() data) {
        this._service.insertYearlyReport(data);
    }

    @Post('/midtermInsert')
    insertMidTermReport(@Body() data) {
        this._service.insertMidTermReport(data);
    }

    @Post('/finalInsert')
    insertFinalReport(@Body() data) {
        this._service.insertFinalReport(data);
    }
}
