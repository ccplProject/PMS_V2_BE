import { Body, ClassSerializerInterceptor, Controller, Delete, Get, HttpCode, Param, Post, Put, Request, UseGuards, UseInterceptors } from '@nestjs/common';
import { Public } from '../../auth/public.decorator';
import { OptionalJwtAuthGuard } from '../../auth/optional-jwt.guard';
import { UserDefinationService } from './user-defination.service';
import { USERDEFINATION } from './entity/user-defination.entity';
import { Pagination } from './user-defination-pagination/pagination';
import { PaginationDto } from '../../pagination/pagination.dto';
import { userdefinationDTO } from './dto/user-defination.dto';
import { request } from 'http';
import { User } from 'src/auth/user.decorator';
import { ROLEDATAMASTER } from './entity/role-master.entity';
import { Pagination1 } from './role-pagination/pagination';
import { MSTCOMMEMPLOYEE } from 'src/entity/MSTCOMMEMPLOYEE.entity';
import { MSTEMPROLEMASTER } from 'src/entity/MSTEMPROLEMASTER.entity';
import { MSTEMPROLEHASPERMISSION } from 'src/entity/MSTEMPROLEHASPERMISSION.entity';
import { Paginationrolemenu } from './rolemenulist/pagination';

@Controller('user-defination')
export class UserDefinationController {
  constructor(private formService: UserDefinationService) { }

  @Get('/post/master/role')
  geteditdata() {
      return this.formService.geteditdata()
  }

  @Get('/load')
  load() {
      return this.formService.load()
  }

  //load data

  // @Post()
  // async load(@Request() request, @Body() dataTableParameters: PaginationDto
  // ): Promise<Pagination<MSTCOMMEMPLOYEE>> {
  //   return await this.formService.load({
  //     limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
  //     page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
  //     filterData: dataTableParameters.filterData,
  //   });
  // }

  @Get('/EMP')
  load1() {
    return this.formService.load1();
  }
  //Old Query

  // @Post()
  // async load(@Request() request, @Body() dataTableParameters: PaginationDto
  // ): Promise<Pagination<USERDEFINATION>> {
  //   return await this.formService.load({
  //     limit: Object.prototype.hasOwnProperty.call(request.query, 'limit') ? request.query.limit : dataTableParameters.length,
  //     page: Object.prototype.hasOwnProperty.call(request.query, 'page') ? request.query.page : dataTableParameters.start,
  //     filterData: dataTableParameters.filterData,
  //   });
  // }

  @Get('/allEmployee')
  getAllEmployee() {
    return this.formService.getAllEmployee();
  }
  @Get('/allTableRole')
  getAllTableRole() {
    return this.formService.getAllTableRole();
  }

  @Get('/editRole/:CODE')
  async editRoleData(@Param() CODE): Promise<MSTEMPROLEMASTER> {
    return this.formService.editRoleData(CODE)
  }

  @Get('/editRolePermissiomn/edit/:id')
  async editRolePermissiomn(@Param() id): Promise<MSTEMPROLEHASPERMISSION> {
    return this.formService.editRolePermissiomn(id)
  }

  @Get('/projectIncharge')
  getAllProjectIncharge() {
    return this.formService.getAllProjectIncharge();
  }


  @Get('/master/permission')
  getpermissiondata() {
    return this.formService.getpermissiondata()
  }

  //Insertion 
  // OLD: insert(@Body() userdefination) { return this.formService.insert(userdefination); }
  // NEW: stays reachable without login (public registration page) but a logged-in admin is recognised.
  @Public()
  @UseGuards(OptionalJwtAuthGuard)
  @Post('/insert')
  insert(@Body() userdefination: userdefinationDTO, @Request() req) {
    return this.formService.insert(userdefination, req.user);
  }

  //For append single row data
  @Get(':EMP_CODE')
  async edit(@Param() EMP_CODE): Promise<MSTCOMMEMPLOYEE> {
    return this.formService.edit(EMP_CODE)
  }

  //Updation
  @Put('/update')
  update(@Body() userdefination: userdefinationDTO) {

    return this.formService.update(userdefination);
  }

  // dropdown
  @Get()
  getuserdefinationList() {
    return this.formService.getuserdefinationList();
  }

@Get('getApprovedFinanceItemCost/:tranNo')
getApprovedFinanceItemCost(
  @Param('tranNo') tranNo: number,
) {
  return this.formService.getApprovedFinanceItemCost(tranNo);
}

  @Post('insert_roles')
  async insertRole(@Request() request, @Body() data) {
    return this.formService.insertRoles(data);
  }

  //Role has permission record insert in to rolehaspermission table
  @Post('insert_role_permission')
  async insertRolehasPermission(@Request() request, @Body() data) {
    return this.formService.insertRolehasPermission(data);
  }

  @Post('update_role_permission')
  async updateRolehasPermission(@Body() data) {
    return this.formService.updateRolehasPermission(data);
  }

  @Post('update_roles')
  async updateRoles(@Body() data) {
    return this.formService.updateRoles(data);
  }

  @Post('testing')
  async testing(@User() user: any) {
  }

  @Post('/update_user')
  async updateUser(@Body() data) {
    return this.formService.update_user(data);
  }

  //Save section letter document
  @Post('/LetterContentData')
  async getLetter(@Body() data) {
    return this.formService.letterData(data);
  }

  @Post('/LetterContentDataExpenditure')
  async getLetterExpenditure(@Body() data) {
    return this.formService.letterDataExpenditure(data);
  }

  @Post('/LetterAddData')
  async postLetter(@Body() data) {
    return this.formService.letterDataAdd(data);
  }

  @Post('/LetterAddDataExpenditure')
  async postLetterExpenditure(@Body() data) {
    return this.formService.letterDataAddExpenditure(data);
  }

  @Post('/generateLetter')
  async generateLetter(@Body() data) {
    return this.formService.generateLetter(data);
  }

  @Post('/generateLetterExpenditure')
  async generateLetterExpenditure(@Body() data) {
    return this.formService.generateLetterExpenditure(data);
  }

  // NEW: the 'Second Year' buttons call these two routes (they did not exist -> HTTP 404). Same generators with year = second.
  @Post('/generateLetter2')
  async generateLetter2(@Body() data) {
    return this.formService.generateLetter({ ...data, year: 'second' });
  }

  @Post('/generateLetterExpenditure2')
  async generateLetterExpenditure2(@Body() data) {
    return this.formService.generateLetterExpenditure({ ...data, year: 'second' });
  }
}
