import { Controller, Get, Param } from '@nestjs/common';
import { Public } from '../../auth/public.decorator';
import { RoleMasterService } from './role-master.service'

@Controller('role-master')
export class RoleMasterController {
    constructor(private roleMasterService: RoleMasterService) { }

    @Public() // used by the registration page before login
    @Get('/allRole')
    getAllRole() {
        return this.roleMasterService.getAllRole();
    }

    @Get('/subRole/:id')
    getSubRole(@Param('id') id) {
        return this.roleMasterService.getSubRole(id);
    }


    @Get('allAccessRole')
    getAllAccessRole() {
        return this.roleMasterService.getAllAccessRole();
    }

}
