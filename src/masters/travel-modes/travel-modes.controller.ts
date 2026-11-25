import { Controller, Get, Post, Body, Param, Request } from '@nestjs/common';
import { MSTTRAVELMODES } from 'src/entity/MSTTRAVELMODES.entity';
import { PaginationDto } from 'src/pagination/pagination.dto';
import { TravelModesService } from './travel-modes.service'
import { Pagination } from './travel-pagination/pagination';

@Controller('travel-modes')
export class TravelModesController {
    constructor(private travelModesService: TravelModesService) { }

    @Get('/allTravelMode')
    getAllTravelMode() {
        return this.travelModesService.getAllTravelMode();
    }

    @Post('insert')
    async addProposal(@Body() data) {
        return this.travelModesService.insert(data);
    }

    @Post('/update')
    update(@Body() data) {
        return this.travelModesService.update(data)
    }

    @Get('/edit/:CODE')
    edit(@Param() CODE) {
        return this.travelModesService.edit(CODE)
    }

    @Get('data')
    loadtabledata() {
        return this.travelModesService.loadtabledata()
    }
}
