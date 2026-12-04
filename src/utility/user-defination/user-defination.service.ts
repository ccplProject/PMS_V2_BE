import { BadRequestException, Injectable } from '@nestjs/common';
import { USERDEFINATION } from './entity/user-defination.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository, UpdateResult } from 'typeorm';
import { Pagination } from './user-defination-pagination/pagination';
import { Pagination1 } from './role-pagination/pagination';
import { PaginationOptionsInterface } from '../../pagination/pagination.option.interface';
import { userdefinationDTO } from './dto/user-defination.dto';
import { ROLEDATAMASTER } from './entity/role-master.entity';
import { ROLEHASPERMISSION } from './entity/role-has-permission.entity';
import { EntityManager } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { In } from 'typeorm';
import { ROLE_DEFINE } from './entity/role-define.entity';
const mime = require('mime');
import * as fs from 'fs';
import { identity } from 'rxjs';
import { MSTCOMMEMPLOYEE } from '../../entity/MSTCOMMEMPLOYEE.entity';
import { MSTEMPROLEDEFINE } from 'src/entity/MSTEMPROLEDEFINE.entity';
import { MSTEMPROLEMASTER } from 'src/entity/MSTEMPROLEMASTER.entity';
import { MSTEMPROLEHASPERMISSION } from 'src/entity/MSTEMPROLEHASPERMISSION.entity';
import { Paginationrolemenu } from './rolemenulist/pagination';
import { CONTENTMASTER } from 'src/entity/CONTENTMASTER.entity';
import { LETTERIDWISE } from 'src/entity/LETTERIDWISE.entity';
// (removed unused Angular-only import 'ngx-num-to-words')
import { TRNPMSPROPOSALPSANCTIONBUDGET } from 'src/entity/TRNPMSPROPOSALPSANCTIONBUDGET.entity';
import { TRNPMSPROPOSAL } from 'src/entity/TRNPMSPROPOSAL.entity';
import { PROJECTPAYMENT } from 'src/entity/PROJECTPAYMENT.entity';
import * as  moment from 'moment';
import { LETTERIDWISEEXPENDITURE } from 'src/entity/LETTERIDWISEEXPENDITURE.entity';
import { EXPENDITURECONTENTMASTER } from 'src/entity/EXPENDITURECONTENTMASTER.entity';
import { TRNPMSPROPOSALFUNDINGAGENCIES } from 'src/entity/TRNPMSPROPOSALFUNDINGAGENCIES.entity';
import { ASACTUALTRAVELESTIMATE } from 'src/entity/ASACTUALTRAVELESTIMATE.entity';
import { recordYear } from 'src/utility/project-year.util';
import { ASACTUALITEMPURCHASE } from 'src/entity/ASACTUALITEMPURCHASE.entity';

// document generation injection
var path = require('path');
const ejs = require('ejs');
const pdf = require('html-pdf');
var convertRupeesIntoWords = require('convert-rupees-into-words');
@Injectable()
export class UserDefinationService {
  // numberInWords!: string;
  // lang: SUPPORTED_LANGUAGE = 'en';
  // value = 123;
  constructor(
    private manager: EntityManager,
    @InjectRepository(MSTCOMMEMPLOYEE) private readonly formPostEmpRepository: Repository<MSTCOMMEMPLOYEE>,
    // @InjectRepository(USERDEFINATION) private readonly formPostRepository: Repository<USERDEFINATION>,
    @InjectRepository(MSTEMPROLEMASTER) private readonly RoleempRepository: Repository<MSTEMPROLEMASTER>,
    // @InjectRepository(ROLEDATAMASTER) private readonly RoleRepository: Repository<ROLEDATAMASTER>,
    @InjectRepository(MSTEMPROLEHASPERMISSION) private readonly RoleHasempRepository: Repository<MSTEMPROLEHASPERMISSION>,
    // @InjectRepository(ROLEHASPERMISSION) private readonly RoleHasRepository: Repository<ROLEHASPERMISSION>,
    @InjectRepository(MSTEMPROLEDEFINE) private readonly empRoleDefineRepository: Repository<MSTEMPROLEDEFINE>,
    // @InjectRepository(ROLE_DEFINE) private readonly RoleDefineRepository: Repository<ROLE_DEFINE>

    @InjectRepository(CONTENTMASTER) private readonly contentRepository: Repository<CONTENTMASTER>,
    @InjectRepository(EXPENDITURECONTENTMASTER) private readonly EXPENDITURECONTENTMASTERRepository: Repository<EXPENDITURECONTENTMASTER>,
    @InjectRepository(LETTERIDWISE) private readonly letterRepository: Repository<LETTERIDWISE>,
    @InjectRepository(LETTERIDWISEEXPENDITURE) private readonly LETTERIDWISEEXPENDITURERepository: Repository<LETTERIDWISEEXPENDITURE>,
    @InjectRepository(TRNPMSPROPOSALPSANCTIONBUDGET) private readonly sanctionBudgetRepository: Repository<TRNPMSPROPOSALPSANCTIONBUDGET>,
    @InjectRepository(TRNPMSPROPOSAL) private readonly tranproposalRepository: Repository<TRNPMSPROPOSAL>,
    @InjectRepository(PROJECTPAYMENT) private readonly projectPaymentRepository: Repository<PROJECTPAYMENT>,
    // private ngxNumToWordsService: NgxNumToWordsService
    @InjectRepository(TRNPMSPROPOSALFUNDINGAGENCIES) private readonly fundingAgencyRepository: Repository<TRNPMSPROPOSALFUNDINGAGENCIES>,
    @InjectRepository(ASACTUALTRAVELESTIMATE) private readonly asactualTravelRepository: Repository<ASACTUALTRAVELESTIMATE>,
    @InjectRepository(ASACTUALITEMPURCHASE) private readonly asactualItemRepository: Repository<ASACTUALITEMPURCHASE>,

  ) { }

  async getpermissiondata() {
    return await this.RoleHasempRepository.find({
      relations: ['role'],
      order: {
        id: 'DESC'
      }
    })
  }


  async geteditdata() {
    return await this.RoleempRepository.find({
      order: {
        CODE: 'DESC'
      }
    })
  }



  // Employee ADD/SHOW/UPDATE
  // OLD: returned every column including the bcrypt PASSWORD hash of every employee to any caller (dropdown needs only name/code)
  // async getAllEmployee() {
  //   return await this.formPostEmpRepository.find()
  // }
  // NEW: same rows and same fields, minus PASSWORD.
  async getAllEmployee() {
    const rows = await this.formPostEmpRepository.find();
    return rows.map(({ PASSWORD, ...rest }: any) => rest);
  }

  async getAllTableRole() {
    return await this.empRoleDefineRepository.find(
      {
        relations: ['employeeid'],
        where: {
          EmpRoleID: 6
        }
      }
    )
  }

  async getAllProjectIncharge() {
    let data = await this.empRoleDefineRepository.find({ relations: ['empRole', 'employeeid'], })

    return data
  }


  async load() {
    return await this.formPostEmpRepository.find({
      relations: ['department', 'employee', 'employee.empRole'],
      order: {
        EMP_CODE: 'DESC'
      }
    })
  }
  //Method for load data from database
  // async load(
  //   options: PaginationOptionsInterface,
  // ): Promise<Pagination<MSTCOMMEMPLOYEE[]>> {
  //   var object = {}
  //   for (var key in options.filterData) {
  //     object[key] = Like(`%${options.filterData[key]}%`)
  //   }
  //   object['STATUS_CODE'] = 1
  //   const [data, recordsTotal] = await this.formPostEmpRepository.createQueryBuilder('emp')
  //     .leftJoinAndSelect('emp.department', 'department')
  //     .leftJoinAndSelect('emp.employee', 'employee')
  //     .innerJoinAndSelect('employee.empRole', 'empRole')
  //     .take(options.limit)
  //     .skip(options.page)
  //     .where(object)
  //     .orderBy('emp.EMP_CODE', 'DESC')
  //     .getManyAndCount()
  //   return new Pagination<MSTCOMMEMPLOYEE[]>({
  //     data,
  //     recordsTotal,
  //   });
  // }

  async load1() {
    var object = {}
    object['STATUS_CODE'] = 1
    let data = await this.formPostEmpRepository.createQueryBuilder('emp')
      .leftJoinAndSelect('emp.department', 'department')
      .leftJoinAndSelect('emp.employee', 'employee')
      .innerJoinAndSelect('employee.empRole', 'empRole')
      .where(object)
      .orderBy('emp.EMP_CODE', 'DESC')
      .getManyAndCount()
    return data
  }


  //insertion into database

  // caller = logged-in user (admin creating an employee). undefined = public self-registration page.
  async insert(userdefination: userdefinationDTO, caller?: any) {
    // NEW: public self-registration can only create a normal PI account (role 4). The page already sends [4];
    // before this the server trusted whatever role list the browser sent, so anyone could register as VC/Admin.
    if (!caller) {
      userdefination.EMP_ROLE_CODE = [4];
      userdefination.EMP_SUB_ROLE_CODE = null;
      userdefination.STATUS_CODE = 1;
    }
    userdefination.NAME = String(userdefination.NAME || '').trim();
    userdefination.USERNAME = String(userdefination.USERNAME || '').trim();
    userdefination.EMAIL = String(userdefination.EMAIL || '').trim();
    userdefination.CONTACT = String(userdefination.CONTACT || '').trim();
    userdefination.DPT_CODE = Number(userdefination.DPT_CODE);

    if (!userdefination.NAME || !userdefination.USERNAME || !userdefination.PASSWORD || !Number.isFinite(userdefination.DPT_CODE)) {
      throw new BadRequestException('Name, Department, Username and Password are required');
    }

    // NEW: username must be unique (login picks the first match, a duplicate could hijack an account)
    const exists = await this.formPostEmpRepository.count({ where: { USERNAME: userdefination.USERNAME } });
    if (exists) {
      throw new BadRequestException('Username already exists');
    }
    const hash = await bcrypt.hash(userdefination.PASSWORD, 10);
    userdefination.PASSWORD = hash;
    const date = new Date();
    date.setDate(date.getDate() + 90);
    userdefination['DATE'] = moment().format("DD/MM/YYYY");
    let result
    if (userdefination.EMP_SUB_ROLE_CODE == null) {
      const emp = new MSTCOMMEMPLOYEE();
      emp['NAME'] = userdefination.NAME;
      emp['DPT_CODE'] = userdefination.DPT_CODE;
      emp['EMAIL'] = userdefination.EMAIL;
      emp['CONTACT'] = userdefination.CONTACT;
      emp['USERNAME'] = userdefination.USERNAME;
      emp['PASSWORD'] = userdefination.PASSWORD;
      emp['DATE'] = moment().format("DD/MM/YYYY");
      emp['STATUS_CODE'] = userdefination.STATUS_CODE ?? 1;
      result = await this.formPostEmpRepository.save(emp);
    } else {
      result = await this.formPostEmpRepository.save(userdefination);
    }

    //insert role id 
    for (let i = 0; i < userdefination.EMP_ROLE_CODE.length; i++) {
      const roleDefine = new MSTEMPROLEDEFINE();
      roleDefine['EmpRoleID'] = userdefination.EMP_ROLE_CODE[i];
      roleDefine['UserId'] = result.EMP_CODE;

      await this.empRoleDefineRepository.save(roleDefine)
    }
    const { PASSWORD, ...safeResult } = result as any;
    return safeResult;
  }

  //featch single row data from database

  async edit(EMP_CODE): Promise<MSTCOMMEMPLOYEE> {
    return this.formPostEmpRepository.findOne({ where: EMP_CODE, relations: ['department', 'employee', 'employee.empRole'], });
  }

  //Updation into database

  async update(userdefination: userdefinationDTO) {

    const hash = await bcrypt.hash(userdefination.PASSWORD, 10);
    userdefination.PASSWORD = hash;
    const employee = new MSTCOMMEMPLOYEE();

    employee['NAME'] = userdefination.NAME
    employee['DPT_CODE'] = userdefination.DPT_CODE
    employee['EMAIL'] = userdefination.EMAIL
    employee['CONTACT'] = userdefination.CONTACT
    employee['USERNAME'] = userdefination.USERNAME
    employee['STATUS_CODE'] = userdefination.STATUS_CODE
    employee['PASSWORD'] = userdefination.PASSWORD
    employee['EMP_SUB_ROLE_CODE'] = (userdefination.EMP_SUB_ROLE_CODE == '' ? null : userdefination.EMP_SUB_ROLE_CODE)
    const result = await this.formPostEmpRepository.update(userdefination.EMP_CODE, employee);

    if (userdefination.EMP_ROLE_CODE.length == 0) {
      throw new BadRequestException('Please select aleast one role')
    }

    let deleteResult = await this.empRoleDefineRepository.delete({ 'UserId': userdefination.EMP_CODE });

    for (let i = 0; i < userdefination.EMP_ROLE_CODE.length; i++) {
      const roleDefine = new MSTEMPROLEDEFINE();
      roleDefine['EmpRoleID'] = userdefination.EMP_ROLE_CODE[i];
      roleDefine['UserId'] = userdefination.EMP_CODE;

      const roledata = await this.empRoleDefineRepository.save(roleDefine)
    }
    return result;
  }





  async insertRoles(data) {
    let result = await this.RoleempRepository.find({
      where: {
        NAME: data.NAME
      }
    });

    if (result.length != 0) {
      throw new BadRequestException('Role Already Exists');
    } else {
      return this.RoleempRepository.save(data);
    }
  }


  async editRoleData(CODE): Promise<MSTEMPROLEMASTER> {
    return this.RoleempRepository.findOne({ where: CODE });
  }

  async editRolePermissiomn(id): Promise<MSTEMPROLEHASPERMISSION> {
    return await this.RoleHasempRepository.findOne({ where: id, relations: ['role'], })
  }


  async updateRoles(data) {
    let updateResult

    const roleMaster = new MSTEMPROLEMASTER();

    roleMaster['STATUS_CODE'] = data.STATUS_CODE
    // roleMaster['Priority'] = data.Priority
    roleMaster['APPROV_ACCESS'] = data.APPROV_ACCESS
    updateResult = await this.RoleempRepository.update({ CODE: data.CODE }, roleMaster);
    let result = await this.RoleempRepository.find({
      where: {
        NAME: data.NAME

      }
    });
    if (result.length != 0 && data.STATUS == result[0].STATUS_CODE) {
      throw new BadRequestException('Role Name Already Exists');
    } else {
      const roleMaster = new MSTEMPROLEMASTER();

      roleMaster['STATUS_CODE'] = data.STATUS_CODE
      updateResult = await this.RoleempRepository.update({ CODE: data.CODE }, roleMaster);

    }

    return updateResult
  }



  //insert role permissions

  // rolehas

  // insert role has permission

  async insertRolehasPermission(data) {
    let resultdata
    let result = await this.RoleHasempRepository.find({
      where: {
        roleID: data.roleID
      }
    });

    if (result.length != 0) {
      throw new BadRequestException('Role Has Been Already Assigned To The Menu');
    } else {
      resultdata = this.RoleHasempRepository.save(data);
    }
    return resultdata
  }

  async updateRolehasPermission(data) {
    let resultdata
    let result = await this.RoleHasempRepository.find({
      where: {
        roleID: data.roleID,
        id: data.id
      }
    });



    if (result.length != 0) {
      resultdata = await this.RoleHasempRepository.update(data.id, data);

    } else {
      throw new BadRequestException('Role Has Been Already Assigned To The Menu');
      // const result = await this.formPostEmpRepository.update(userdefination.EMP_CODE, employee);
    }
    return resultdata
  }






  // For login purpose fetch data
  // Login: read ONE user with the same joins as getuserdefinationList() (same object shape for the frontend).
  async getUserForLogin(username: string) {
    return await this.formPostEmpRepository.createQueryBuilder("user")
      .leftJoinAndSelect("user.department", "department")
      .innerJoinAndSelect("user.employee", "employee")
      .innerJoinAndSelect("employee.empRole", "empRole")
      .innerJoinAndSelect("empRole.rolepermission", "rolepermission")
      .leftJoinAndSelect("empRole.mstDocFlowMasterRole", "mstDocFlowMasterRole")
      .innerJoinAndSelect("mstDocFlowMasterRole.mstDocFlowMaster", "mstDocFlowMaster")
      .where("user.USERNAME = :username", { username })
      .getOne()
  }

  async getuserdefinationList() {
    return await this.formPostEmpRepository.createQueryBuilder("user")
      .leftJoinAndSelect("user.department", "department")
      .innerJoinAndSelect("user.employee", "employee")
      .innerJoinAndSelect("employee.empRole", "empRole")
      .innerJoinAndSelect("empRole.rolepermission", "rolepermission")
      .leftJoinAndSelect("empRole.mstDocFlowMasterRole", "mstDocFlowMasterRole")
      .innerJoinAndSelect("mstDocFlowMasterRole.mstDocFlowMaster", "mstDocFlowMaster")
      .getMany()

  }


  //update user profile datails
  async update_user(data) {
    let imgProfilePath = '';
    // update user details
    let user = new USERDEFINATION();
    user['NAME'] = data.firstName;
    user['CONTACT'] = data.phone;
    user['EMAIL'] = data.email;


    //check current password is correct or not
    if (data.currentPassword != '' && data.confirmPassword != '') {
      let details = await this.formPostEmpRepository.findOne({ where: { EMP_CODE: data.EMP_CODE } });

      let curr_pass = await bcrypt.hash(data.currentPassword, 10);

      if (curr_pass != details.PASSWORD) {

        let newPassword = await bcrypt.hash(data.confirmPassword, 10);
        user['PASSWORD'] = newPassword;

      } else {
        throw new BadRequestException('Current password not matched')
        const date = new Date();
        date.setDate(date.getDate() + 90);
        user['DATE'] = date.toString();
      }
    }

    let result = await this.formPostEmpRepository.update(data.EMP_CODE, user);

    return result;
  }



  async letterData(data) {
    let array = data.toString().split(",");
    array.map(x => parseInt(x));
    var id = parseInt(array[0])
    var tranno = parseInt(array[1])
    let res = await this.letterRepository.find({ where: { tran_no: tranno } })
    if (res.length == 0) {
      return await this.contentRepository.findOne({ where: { id: id } })
    } else {
      return await this.letterRepository.findOne({ where: { tran_no: tranno } })
    }
    return
  }

  async letterDataExpenditure(data) {
    let array = data.toString().split(",");
    array.map(x => parseInt(x));
    var id = parseInt(array[0])
    var tranno = parseInt(array[1])
    let res = await this.LETTERIDWISEEXPENDITURERepository.find({ where: { tran_no: tranno } })
    if (res.length == 0) {
      return await this.EXPENDITURECONTENTMASTERRepository.findOne({ where: { id: id } })
    } else {
      return await this.LETTERIDWISEEXPENDITURERepository.findOne({ where: { tran_no: tranno } })
    }
    return
  }

  async letterDataAdd(data) {

    var newStr = data.content.replace(/&lt;/g, "<");
    var content = newStr.replace(/&gt;/g, ">");

    // OLD (disabled): wrote the editor text into ONE shared template file at a hard-coded E:\ path (broke on any other server and
    // mixed up different projects). The text is stored per project in LETTERIDWISE below and read from there when generating.
    // await fs.writeFile('E:/PMSBACKEND/Source/pms-backend/dist/utility/user-defination/htmltoejs.ejs', content, function (err) { ... });

    let res = await this.letterRepository.find({ where: { tran_no: data.tran_no } })
    if (res.length != 0) {
      let letterData = new LETTERIDWISE();
      let funding = new TRNPMSPROPOSALFUNDINGAGENCIES()

      letterData['content'] = content;
      letterData['tran_no'] = data.tran_no;
      letterData['type'] = data.type;
      funding['STATUS_CODE'] = 3
      await this.letterRepository.update({ tran_no: data.tran_no }, letterData)

      await this.fundingAgencyRepository.update(
        { TRAN_NO: data.tran_no },
        funding
      )

      return { message: "Updated Successfully" }

    } else {
      let letterData = new LETTERIDWISE();

      letterData['content'] = content;
      letterData['tran_no'] = data.tran_no;
      letterData['type'] = data.type;

      return await this.letterRepository.save(letterData);
    }
  }

  async letterDataAddExpenditure(data) {

    var newStr = data.content.replace(/&lt;/g, "<");
    var content = newStr.replace(/&gt;/g, ">");


    // OLD (disabled): same hard-coded E:\ file write for the statement of expenditure (path even had a stray back-tick).

    let res = await this.LETTERIDWISEEXPENDITURERepository.find({ where: { tran_no: data.tran_no } })
    if (res.length != 0) {
      let letterData = new LETTERIDWISEEXPENDITURE();

      letterData['content'] = content;
      letterData['tran_no'] = data.tran_no;
      letterData['type'] = data.type;

      return await this.LETTERIDWISEEXPENDITURERepository.update({ tran_no: data.tran_no }, letterData);
    } else {
      let letterData = new LETTERIDWISEEXPENDITURE();

      letterData['content'] = content;
      letterData['tran_no'] = data.tran_no;
      letterData['type'] = data.type;

      return await this.LETTERIDWISEEXPENDITURERepository.save(letterData);
    }

  }


  //   async generateLetter(data1) {
  //     let finYear
  //     let proName
  //     var sysDate = new Date()
  //     var year = sysDate.getFullYear();
  //     var month = new Date().getMonth();
  //     month > 2 ? finYear = year : finYear = year - 1
  //     let yr = finYear + 1
  //     let financeYear = finYear + '-' + yr
  //     let res = 0
  //     let result = await this.letterRepository.findOne({ where: { tran_no: data1.tran_no } });

  // let projectScheme = await this.tranproposalRepository
  //   .createQueryBuilder('tp')
  //   .leftJoin('mstscheme', 'ms', 'ms.CODE = tp.SCHEME_CODE')
  //   .select([
  //     'ms.NAME'
  //   ])
  //   .addSelect('ms.NAME', 'scheme_name')
  //   .where('tp.TRAN_NO = :tranNo', {
  //     tranNo: data1.tran_no
  //   })
  //   .getRawMany();



  //     let result1 = await this.sanctionBudgetRepository.find({
  //       where: {
  //         TRAN_NO: data1.tran_no,
  //         YEAR: '2022-2023'
  //       }
  //     });

  //     let project = await this.tranproposalRepository.find({
  //       where: {
  //         TRAN_NO: data1.tran_no,
  //       }
  //     });

  //     let projectrecpayment = await this.projectPaymentRepository.find({
  //       where: {
  //         TRAN_NO: data1.tran_no,
  //       }
  //     });


  //     if (result1.length != 0) {
  //       result1.forEach(element => {
  //         res = Number(element.ITEM_SANC_COST) + Number(res)
  //       });

  //     } else {
  //       res = 0
  //     }

  //     var output = convertRupeesIntoWords(res);
  //     var output1 = convertRupeesIntoWords(Number(projectrecpayment[0].DEPOSIT_AMOUNT));

  //     const data = {
  //       font: {
  //         "color": "green",
  //       },
  //       testData: [
  //         {
  //           "name": "<p><span class=\"T1\" style=\"font-family:'DevLys 010'; margin: 0;\">0-06537 esa 5 dk LFkuh; eku gS&</span></p>"
  //         }],
  //       object: {
  //         "name": 'ajit',
  //         "schemeName":projectScheme[0].ms_NAME,
  //         "sanction": this.inrFmt(res),
  //         "sanctionword": output,
  //         "received": Number(projectrecpayment[0].DEPOSIT_AMOUNT),
  //         "receivedword": output1,
  //         "projectName": project[0].PROJECT_NAME
  //       },

  //       header: { "height": "5mm" }, footer: { "height": "5mm" }, border: { top: '30px', bottom: '30px', left: '10px' }
  //     };


  //      console.log("object ->> " , data.object)

  //     let pdfdata
  //     const filePathName = path.resolve(__dirname, 'htmltoejs.ejs');
  //     const htmlString = fs.readFileSync(filePathName).toString();
  //     let options = { format: 'A4' };
  //     const ejsData = await ejs.render(htmlString, data, function (res, req) {
  //       res.render('', data)
  //     });

  //     let date1 = moment(new Date()).format('DD-MM-YYYY hh.mm')
  //     let value1

  //     value1 = await pdf.create(ejsData, options).toFile(`upload/${data1.tran_no}/${date1}_generatedfile.pdf`, (err, response) => {
  //       return response;
  //     });
  //     if (!fs.existsSync(`upload/${data1.tran_no}/${date1}_generatedfile.pdf`)) {
  //       let filename = `upload/${data1.tran_no}/${date1}_generatedfile.pdf`
  //       let value = {}
  //       value['pdfdata'] = filename
  //       return value
  //     }
  //   }

  // ---------------------------------------------------------------------------------------------------------------
  // UC / Statement helpers (NEW)
  // ---------------------------------------------------------------------------------------------------------------
  /** 'first' -> 1, 'second' -> 2 (PROJECT_YEAR of the sanction budget). Anything else -> 1 (old behaviour). */
  private ucYearNo(year: any): number { return String(year || 'first').toLowerCase().startsWith('s') ? 2 : 1; }

  /** render the project's own saved letter text (DB) if it exists, else the default .ejs template */
  private async renderLetterHtml(saved: string | undefined, templateFile: string, data: any): Promise<string> {
    let tpl = saved && String(saved).trim() ? String(saved) : fs.readFileSync(path.resolve(__dirname, templateFile), 'utf8');
    if (saved && String(saved).trim()) {
      // NEW: the text saved per project is an old copy of the template with the scheme name and the university letter number/date typed in
      // (RESEARCH INITIATION SCHEME, "SU/C&U.D. Section/23/171 dated 15 May 2018"). Those fixed words are replaced by the project's own values.
      tpl = tpl
        .replace(/RESEARCH\s+INITI?ATION\s+SCHEME/gi, '<%= object.schemeName || "RESEARCH INITIATION SCHEME" %>')
        .replace(/SU\/C&(?:amp;)?U\.D\.(?:\s|&nbsp;)*Section\/23\/171(?:\s|&nbsp;)*dated(?:\s|&nbsp;)*15(?:\s|&nbsp;)*May(?:\s|&nbsp;)*2018/gi, '<%= object.outwordNo %> dated <%= object.startdate %>');
    }
    try {
      return await ejs.render(tpl, data);
    } catch (e) {
      // a typo inside the saved text must not give a blank HTTP 500: fall back to the default template
      console.warn('UC: saved letter text could not be rendered (' + (e as any).message + ') - default template used');
      return await ejs.render(fs.readFileSync(path.resolve(__dirname, templateFile), 'utf8'), data);
    }
  }

  /** create the PDF and RESOLVE ONLY WHEN THE FILE EXISTS (old code answered before the file was written) */
  private makePdf(html: string, pdfPath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      pdf.create(html, { format: 'A4' }).toFile(pdfPath, (err, res) => (err ? reject(err) : resolve(pdfPath)));
    });
  }

  /** University letter (outward) number of the sanction: 1st year -> funding agency row, 2nd year -> its SECOND-year row */
  private async outwardNoFor(tranNo: any, yearNo: number): Promise<any> {
    try {
      const entity = yearNo === 2 ? 'TRNPMSPROPOSALFUNDINGAGENCIESSECOND' : 'TRNPMSPROPOSALFUNDINGAGENCIES';
      const repo = this.fundingAgencyRepository.manager.getRepository(entity);
      const row: any = await repo.findOne({ where: { TRAN_NO: tranNo } as any, order: { CODE: 'DESC' } as any });
      return row && row.OUTWARD_NUMBER ? row.OUTWARD_NUMBER : '';
    } catch (e) {
      return '';
    }
  }

  /** NEW: sanction date, project start date and the period of expenditure of a project year, as printed on the UC / statement.
   *  The project's own dates are used when they are filled; otherwise the sanction letter date / first payment date; year 2 starts one year later. */
  private async projectDates(project: any, tranNo: any, yearNo: number): Promise<{ sanction: string; start: string; from: string; to: string }> {
    const fmt = (d: any) => { const m = moment(d, ['YYYY-MM-DD', 'DD/MM/YYYY', 'DD-MM-YYYY', moment.ISO_8601], true); return m.isValid() ? m : null; };
    let sanction: any = fmt(project && project.SANCTION_DATE);
    let start: any = fmt(project && project.PROJECT_START_DATE);
    try {
      if (!sanction || !start) {
        const fa: any = await this.fundingAgencyRepository.manager.getRepository('TRNPMSPROPOSALFUNDINGAGENCIES').findOne({ where: { TRAN_NO: tranNo } as any, order: { CODE: 'ASC' } as any });
        const faDate = fa && (fmt(fa.DATE) || (fa.SYSADD_DATETIME ? moment(fa.SYSADD_DATETIME) : null));
        sanction = sanction || faDate;
        start = start || faDate;
      }
      if (!start) {
        const pay: any = await this.projectPaymentRepository.findOne({ where: { TRAN_NO: tranNo } as any, order: { CODE: 'ASC' } as any });
        if (pay && pay.SYSADD_DATETIME) start = moment(pay.SYSADD_DATETIME);
      }
    } catch (e) { /* dates stay empty */ }
    start = start || sanction;
    const show = (m: any) => (m ? m.format('DD MMM YYYY') : '');
    if (!start) return { sanction: show(sanction), start: '', from: '', to: '' };
    const from = moment(start).add(yearNo === 2 ? 12 : 0, 'months');
    const to = moment(from).add(12, 'months').subtract(1, 'days');
    return { sanction: show(sanction), start: show(start), from: show(from), to: show(to) };
  }

  /** Indian digit grouping for amounts printed on the PDFs: 1234567.5 -> 12,34,567.50 (text is returned unchanged) */
  private inrFmt(v: any): any {
    if (v === null || v === undefined || String(v).trim() === '') { return v; }
    const n = typeof v === 'number' ? v : Number(String(v).replace(/,/g, ''));
    return isFinite(n) ? n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : v;
  }

  private needPayment(rows: any[], tranNo: any, yearNo: number, yearFund = 0) {
    if (!rows || !rows.length) {
      throw new BadRequestException('No payment receipt is marked for project ' + tranNo + ' yet. Mark the payment first, then generate the certificate.');
    }
    // second year -> second receipt if there is one, otherwise the latest; first year -> first receipt (as before)
    // NEW: no second receipt marked yet -> the year-2 fund is the year-2 sanction (incl. carry-forward). The year-1 receipt (125,000) was
    // printed as "received" on the 2nd-year certificate.
    if (yearNo === 2 && !rows[1] && yearFund > 0) { return { ...rows[rows.length - 1], DEPOSIT_AMOUNT: yearFund }; }
    return yearNo === 2 ? (rows[1] || rows[rows.length - 1]) : rows[0];
  }

  async generateLetter(data1) {
    const yearNo = this.ucYearNo(data1.year);
    let finYear;
    let proName;

    var sysDate = new Date();
    var year = sysDate.getFullYear();
    var month = new Date().getMonth();

    month > 2 ? finYear = year : finYear = year - 1;

    let yr = finYear + 1;
    let financeYear = finYear + '-' + yr;

    let res = 0;
    let res1 = 0;
    let ucAmount = 0


    // ---------------- LETTER ----------------

    let result = await this.letterRepository.findOne({
      where: {
        tran_no: data1.tran_no
      }
    });

    // ---------------- SCHEME NAME ----------------

    let projectScheme = await this.tranproposalRepository
      .createQueryBuilder('tp')
      .leftJoin('mstscheme', 'ms', 'ms.CODE = tp.SCHEME_CODE')
      .select([
        'ms.NAME'
      ])
      .where('tp.TRAN_NO = :tranNo', {
        tranNo: data1.tran_no
      })
      .getRawMany();


    let getyear = await this.sanctionBudgetRepository.find({
      where: {
        TRAN_NO: data1.tran_no
      }
    })

    // ---------------- SANCTION BUDGET ----------------

    const getYear = getyear.map(item => item.YEAR);

    let result1 = await this.sanctionBudgetRepository.find({
      where: {
        TRAN_NO: data1.tran_no,
        YEAR: In(getYear)
      }
    });

    // ---------------- PROJECT ----------------


    // select * from asactualtravelestimate WHERE "TRAN_NO" = 36 AND "IS_APPROVED_FINANCE" = 1

    let asActualTravel = await this.asactualTravelRepository.find({
      where: {
        TRAN_NO: data1.tran_no,
        IS_APPROVED_FINANCE: 1
      }
    });


    let asActualItem = await this.asactualItemRepository.find({
      where: {
        TRAN_NO: data1.tran_no,
        IS_APPROVED_FINANCE: 1
      }
    });

    // NEW: the UC of a year shows the expenditure of THAT project year (it used to add every year together, so the 2nd-year UC repeated year 1)
    asActualTravel = asActualTravel.filter(r => recordYear(r) === yearNo);
    asActualItem = asActualItem.filter(r => recordYear(r) === yearNo);

    if (asActualTravel.length != 0 || asActualItem.length != 0) {

      let res = 0;
      let res1 = 0;

      asActualTravel.forEach(element => {
        res += Number(element.ACTUAL_EXPENDITURE || 0);
      });

      asActualItem.forEach(element => {
        res1 += Number(element.ITEM_COST || 0);
      });

      ucAmount = res + res1;

    } else {
      res = 0;
    }

    let actualAMT = await this.sanctionBudgetRepository.find({
      where: {
        TRAN_NO: data1.tran_no,
        YEAR: In(getYear)
      }
    });



    let project = await this.tranproposalRepository.find({
      where: {
        TRAN_NO: data1.tran_no,
      }
    });

    // ---------------- PAYMENT ----------------

    let projectrecpayment = await this.projectPaymentRepository.find({
      where: {
        TRAN_NO: data1.tran_no,
      }
    });


    // ---------------- SANCTION TOTAL ----------------

    // if (result1.length != 0) {

    //   result1.forEach(element => {
    //     res = Number(element.ITEM_SANC_COST) + Number(res);
    //   });

    // } else {
    //   res = 0;
    // }

    // ---------------- AMOUNT IN WORDS ----------------

    const yearFund = (await this.sanctionBudgetRepository.find({ where: { TRAN_NO: data1.tran_no, PROJECT_YEAR: yearNo } as any }))
      .reduce((a: number, r: any) => a + (Number(r.ITEM_SANC_COST) || 0), 0);
    const payRow = this.needPayment(projectrecpayment, data1.tran_no, yearNo, yearFund);   // NEW: year-2 fund when no second receipt exists
    if (!project.length) { throw new BadRequestException('Project ' + data1.tran_no + ' was not found'); }
    var output = convertRupeesIntoWords(ucAmount);

    var output1 = convertRupeesIntoWords(
      Number(payRow.DEPOSIT_AMOUNT)
    );

    // ---------------- DATA ----------------

    const data = {

      font: {
        color: "green",
      },

      testData: [
        {
          name: "<p><span class=\"T1\" style=\"font-family:'DevLys 010'; margin: 0;\">0-06537 esa 5 dk LFkuh; eku gS&</span></p>"
        }
      ],

      object: {

        name: 'ajit',

        schemeName: (projectScheme[0] && projectScheme[0].ms_NAME) || '',

        sanction: this.inrFmt(ucAmount),

        sanctionword: output,

        received: this.inrFmt(Number(payRow.DEPOSIT_AMOUNT)),

        receivedword: output1,

        projectName: project[0].PROJECT_NAME,

        // NEW: the letter text uses these two but they were never supplied (printed blank)
        outwordNo: await this.outwardNoFor(data1.tran_no, yearNo),
        startdate: (await this.projectDates(project[0], data1.tran_no, yearNo)).sanction || project[0].SANCTION_DATE || '',   // NEW: falls back to the sanction letter date
        year: yearNo === 2 ? 'Second Year' : 'First Year'
      },

      header: {
        height: "5mm"
      },

      footer: {
        height: "5mm"
      },

      border: {
        top: '30px',
        bottom: '30px',
        left: '10px'
      }
    };


    // ---------------- RENDER (project's own saved text first, default template otherwise) ----------------
    const ejsData = await this.renderLetterHtml(result ? result.content : undefined, 'htmltoejs.ejs', data);

    // ---------------- PDF ----------------
    let date1 = moment(new Date()).format('DD-MM-YYYY hh.mm');
    const folderPath = `upload/${data1.tran_no}`;
    if (!fs.existsSync(folderPath)) { fs.mkdirSync(folderPath, { recursive: true }); }
    const pdfPath = `${folderPath}/${date1}_${yearNo === 2 ? 'second' : 'first'}_generatedfile.pdf`;
    await this.makePdf(ejsData, pdfPath);     // OLD: callback was not awaited -> the link could open before the file existed

    // ---------------- RETURN ----------------

    return {
      pdfdata: pdfPath
    };
  }


  async generateLetterExpenditure(data1) {
    const yearNo = this.ucYearNo(data1.year);
    let finYear
    let proName
    var sysDate = new Date()
    var year = sysDate.getFullYear();
    var month = new Date().getMonth();
    month > 2 ? finYear = year : finYear = year - 1
    let yr = finYear + 1
    // let financeYear = finYear + '-' + yr
    // OLD: let financeYear = '2026-2027'   (hard-coded year)
    let financeYear = finYear + '-' + yr

    let res = 0
    let result = await this.LETTERIDWISEEXPENDITURERepository.findOne({ where: { tran_no: data1.tran_no } });

    let result1 = await this.sanctionBudgetRepository.find({
      where: {
        TRAN_NO: data1.tran_no,
        PROJECT_YEAR: yearNo
      }
    });

    let project = await this.tranproposalRepository.find({
      where: {
        TRAN_NO: data1.tran_no,
      }
    });

    let projectrecpayment = await this.projectPaymentRepository.find({
      where: {
        TRAN_NO: data1.tran_no,
      }
    });

    if (result1.length != 0) {
      result1.forEach(element => {
        res = Number(element.ITEM_SANC_COST) + Number(res)
      });

    } else {
      res = 0
    }

    const yearFund = (await this.sanctionBudgetRepository.find({ where: { TRAN_NO: data1.tran_no, PROJECT_YEAR: yearNo } as any }))
      .reduce((a: number, r: any) => a + (Number(r.ITEM_SANC_COST) || 0), 0);
    const payRow = this.needPayment(projectrecpayment, data1.tran_no, yearNo, yearFund);
    if (!project.length) { throw new BadRequestException('Project ' + data1.tran_no + ' was not found'); }
    var output = convertRupeesIntoWords(res);
    var output1 = convertRupeesIntoWords(Number(payRow.DEPOSIT_AMOUNT));

    let response = []
    let datanew = await this.tranproposalRepository.find({
      relations: ['department', 'scheme', 'funAjency', 'proposedBudget', 'SanctionBudgetTran', 'SanctionBudgetTran.SanctionBudgetItem', 'SanctionBudgetTran.SanctionBudgetItemSubHead', 'estTravelTranNo', 'ItemPurTranNo'],
      where: { TRAN_NO: data1.tran_no },
      order: { TRAN_NO: 'DESC' },
    });
    // NEW: only finance-approved actual expenses count (the UC already did this; the statement counted every row and so disagreed)
    const approvedOnly = (x: any) => Number(x.IS_APPROVED_FINANCE) === 1
    let TotExpcount = 0
    // NEW: the statement of a year covers only that project year's budget rows and expenses (it used to mix year 1 and year 2)
    datanew.forEach(element => {
      element.estTravelTranNo = (element.estTravelTranNo || []).filter(x => recordYear(x) === yearNo)
      element.ItemPurTranNo = (element.ItemPurTranNo || []).filter(x => recordYear(x) === yearNo)
      element.proposedBudget = (element.proposedBudget || []).filter(x => recordYear(x) === yearNo)
      let res = []
      let element1 = {}
      element.estTravelTranNo.filter(approvedOnly).forEach(ele => {
        TotExpcount = TotExpcount + Number(ele.ACTUAL_EXPENDITURE)
      })

      element.ItemPurTranNo.filter(approvedOnly).forEach(ele => {
        TotExpcount = TotExpcount + Number(ele.ITEM_COST)
      })
      var number = TotExpcount;
      let Exp = number.toLocaleString('en-IN');

      element.proposedBudget.forEach(ele => {
        let ele1 = {}
        let TotHeadCount = 0
        element.estTravelTranNo.filter(approvedOnly).forEach(value => {
          // NEW: travel expenses created automatically at final approval carry no sub-head, so they never matched the Travel budget row
          // (travel showed 0 spent). A travel expense without a sub-head belongs to the Travel head (3).
          if (ele.ITEM_SUB_HEAD_CODE == value.ITEM_SUB_HEAD_CODE ||
            (Number(ele.ITEM_HEAD_CODE) === 3 && (value.ITEM_SUB_HEAD_CODE === null || value.ITEM_SUB_HEAD_CODE === undefined || (value.ITEM_SUB_HEAD_CODE as any) === ''))) {
            TotHeadCount = TotHeadCount + Number(value.ACTUAL_EXPENDITURE)
          }

        });
        element.ItemPurTranNo.filter(approvedOnly).forEach(value => {
          if (ele.ITEM_SUB_HEAD_CODE == value.ITEM_SUB_HEAD_CODE) {
            TotHeadCount = TotHeadCount + Number(value.ITEM_COST)
          }
        })
        // NEW: 'Sanctioned amount' = the sanction row of THIS year and sub-head (year 2 includes the carry-forward from year 1). It used the
        // proposed amount, so year 2 showed negative balances although the carry-forward had been added.
        const sancRow = [...(result1 || [])].filter((r: any) => r.ITEM_SUB_HEAD_CODE == ele.ITEM_SUB_HEAD_CODE).sort((a: any, b: any) => Number(a.CODE) - Number(b.CODE)).pop()
        let cost = sancRow && sancRow.ITEM_SANC_COST !== null && sancRow.ITEM_SANC_COST !== undefined && String(sancRow.ITEM_SANC_COST).trim() !== '' && Number.isFinite(Number(String(sancRow.ITEM_SANC_COST).replace(/,/g, ''))) ? Number(String(sancRow.ITEM_SANC_COST).replace(/,/g, '')) : Number(ele['ITEM_COST'])
        ele['ITEM_COST'] = String(cost)
        let totalcost = TotHeadCount
        let subs = cost - totalcost
        var number = TotHeadCount;
        let Exp = number.toLocaleString('en-IN');
        ele['TotHeadCount'] = (Exp) + '.00'
        ele1['ITEM_TYPE'] = ele['ITEM_TYPE']
        ele1['ITEM_HEAD_NAME'] = ele['ITEM_HEAD_NAME']
        ele1['ITEM_SUB_HEAD_NAME'] = ele['ITEM_SUB_HEAD_NAME']
        ele1['ITEM_COST'] = this.inrFmt(ele['ITEM_COST'])
        ele1['TotHeadCount'] = ele['TotHeadCount']
        ele1['TmpTotHeadCount'] = number
        ele1['sub'] = this.inrFmt(subs)
        // NEW: plain numbers for the totals (ITEM_COST / sub above are already formatted text like "30,000.00", and Number() of that is NaN)
        ele1['RawCost'] = cost
        ele1['RawSub'] = subs

        res.push(ele1)

      })

      // if (Number(Exp) != 0) {
      let cost_tot = 0
      let tot_TotHeadCount = 0
      let tot_sub = 0

      res.forEach(element => {
        cost_tot = Number(cost_tot) + Number(element['RawCost'])
        tot_TotHeadCount = Number(tot_TotHeadCount) + Number(element.TmpTotHeadCount)
        tot_sub = Number(tot_sub) + Number(element['RawSub'])
      });
      element1['Expenses'] = (Exp) + '.00'
      element1['BUDGET'] = res
      element1['YEAR'] = financeYear
      element1['cost_tot'] = this.inrFmt(cost_tot)
      element1['tot_TotHeadCount'] = this.inrFmt(tot_TotHeadCount)
      element1['tot_sub'] = this.inrFmt(tot_sub)
      response.push(element1)
      // }
    });

    const data = {
      // object: {
      //   "name": project[0].SHORT_NAME,
      //   "received": Number(projectrecpayment[0].DEPOSIT_AMOUNT),
      //   "receivedword": output1,
      //   "projectName": project[0].PROJECT_NAME,
      //   "projectstartdate": project[0].PROJECT_START_DATE,
      //   "year": financeYear,
      //   // "tableresponse": response

      // },
      object: {
        "name": project[0].SHORT_NAME,
        "sanction": res,
        "sanctionword": output,
        "received": this.inrFmt(Number(payRow.DEPOSIT_AMOUNT)),
        "receivedword": output1,
        "projectName": project[0].PROJECT_NAME,
        "outwordNo": await this.outwardNoFor(data1.tran_no, yearNo),
        "startdate": (await this.projectDates(project[0], data1.tran_no, yearNo)).sanction || project[0].SANCTION_DATE,
        "projectstartdate": (await this.projectDates(project[0], data1.tran_no, yearNo)).start || project[0].PROJECT_START_DATE,
        // NEW: the template printed these two but they were never supplied (blank 'Period of Expenditure: From  to')
        "from_date": (await this.projectDates(project[0], data1.tran_no, yearNo)).from,
        "to_date": (await this.projectDates(project[0], data1.tran_no, yearNo)).to,
        // NEW: scheme of THIS project (the header said RESEARCH INITIATION SCHEME for every scheme)
        "schemeName": ((datanew && datanew[0] && (datanew[0] as any).scheme && (datanew[0] as any).scheme.NAME) || ''),
        "year": financeYear,
        "yearName": yearNo === 2 ? 'Second Year' : 'First Year',   // NEW: the header said 'First Year' also for year 2
        // "outwordNo":projectOutword[0].OUTWARD_NUMBER
      },
      object1: {
        "tableresponse": response
      },
    };
    // NEW: project's own saved text first (DB), default template otherwise; the PDF is awaited
    const ejsData = await this.renderLetterHtml(result ? result.content : undefined, 'htmltoejsbudget.ejs', data);
    let date1 = moment(new Date()).format('DD-MM-YYYY hh.mm');
    const folderPath = `upload/${data1.tran_no}`;
    if (!fs.existsSync(folderPath)) { fs.mkdirSync(folderPath, { recursive: true }); }
    const pdfPath = `${folderPath}/${date1}_${yearNo === 2 ? 'second' : 'first'}_generatedStatementExpenfile.pdf`;
    await this.makePdf(ejsData, pdfPath);
    return { pdfdata: pdfPath };
  }


  async getApprovedFinanceItemCost(tranNo: number): Promise<any> {
    return await this.asactualItemRepository
      .createQueryBuilder('A')
      .select('A.ITEM_COST', 'ITEM_COST')
      .where('A.TRAN_NO = :tranNo', { tranNo })
      .andWhere('A.IS_APPROVED_FINANCE = 1')
      .getRawMany();
  }
}


