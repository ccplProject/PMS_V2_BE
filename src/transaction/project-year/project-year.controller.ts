import { Body, Controller, Get, Param, Post, Request } from '@nestjs/common';
import { ProjectYearService } from './project-year.service';

@Controller('project-year')
export class ProjectYearController {
  constructor(private readonly service: ProjectYearService) {}

  /** Projects of the logged-in PI (the PI is taken from the token, not from the request). */
  @Get('my')
  my(@Request() req) {
    return this.service.myProjects(Number(req.user?.userId));
  }

  @Get('preview/:tranNo')
  preview(@Request() req, @Param('tranNo') tranNo: string) {
    return this.service.preview(Number(tranNo), req.user?.userId);
  }

  /** Closes year 1 (carry forward + move to year 2). Irreversible. */
  @Post('close')
  close(@Request() req, @Body() body: any) {
    return this.service.close(Number(body?.TRAN_NO), req.user?.userId, req.user?.username);
  }
}
