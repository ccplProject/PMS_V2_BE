import { Controller, Body, Get, Request, Param, Post } from '@nestjs/common';
import { Public } from '../../auth/public.decorator';
import { PaginationDto } from 'src/pagination/pagination.dto';
import { MSTCOMMDEPARTMENT } from '../../entity/MSTCOMMDEPARTMENT.entity';
import { DepartmentService } from './department.service'
import { Pagination } from './dpartment-pagination/pagination';

@Controller('department')
export class DepartmentController {
    constructor(private departmentService: DepartmentService) { }


    @Public() // used by the registration page before login
    @Get('/allDepartment')
    getAllDepartment() {
        return this.departmentService.getAllDepartment();
    }

    @Post('/insert')
    insert(@Body() data) {
        return this.departmentService.insert(data)
    }

    @Post('/update')
    update(@Body() data) {
        return this.departmentService.update(data)
    }

    @Get('/edit/:CODE')
    edit(@Param() CODE) {
        return this.departmentService.edit(CODE)
    }

    @Get('data')
    loadtabledata() {
        return this.departmentService.loadtabledata()
    }

}
