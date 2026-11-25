import { Controller, Get, Post, Body, Request, Param } from '@nestjs/common';
import { MSTSCHEME } from 'src/entity/MSTSCHEME.entity';
import { PaginationDto } from 'src/pagination/pagination.dto';
import { Pagination } from './scheme-pagination/pagination';
import { SchemeService } from './scheme.service';

@Controller('scheme')
export class SchemeController {
    constructor(private schemeService: SchemeService) { }

    @Get('/allScheme')
    getAllScheme() {
        return this.schemeService.getAllScheme();
    }

    @Post('/insert')
    insert(@Body() data) {
        return this.schemeService.insert(data)
    }

    @Post('/update')
    update(@Body() data) {
        return this.schemeService.update(data)
    }

    @Get('/edit/:CODE')
    edit(@Param() CODE) {
        return this.schemeService.edit(CODE)
    }

    @Get('data')
    loadtabledata() {
        return this.schemeService.loadtabledata()
    }

}
