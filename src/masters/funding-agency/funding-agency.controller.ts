import { Body, Controller,Param, Request, Get, Post } from '@nestjs/common';
import { MSTFUNDINGAGENCY } from 'src/entity/MSTFUNDINGAGENCY.entity';
import { PaginationDto } from 'src/pagination/pagination.dto';
import { Pagination } from './funding-agency-pagination/pagination';
import { FundingAgencyService } from './funding-agency.service'

@Controller('funding-agency')
export class FundingAgencyController {

    constructor(private fundingAgencyService: FundingAgencyService) { }

    @Get('/allFundingAgency')
    getAllFundingAgency() {
        return this.fundingAgencyService.getAllFundingAgency();
    }

    @Post('insert')
    async insert(@Request() request, @Body() data) {
      return this.fundingAgencyService.insert(data);
    }
  
    @Post('data')
    async loadtabledata(@Request() request, @Body() dataTableParameters: PaginationDto
    ): Promise<Pagination<MSTFUNDINGAGENCY>> {
        return await this.fundingAgencyService.loadtabledata({
            limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
            page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
            filterData: dataTableParameters.filterData,

        });
    }

    @Get('/edit/:CODE')
    edit(@Param() CODE) {
        return this.fundingAgencyService.edit(CODE)
    }

    @Post('/update')
    update(@Body() data) {
        return this.fundingAgencyService.update(data)
    }


}
