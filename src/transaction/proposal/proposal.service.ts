import { uniqueFileId } from '../../common/unique-file-id';
import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TRNPMSPROPOSAL } from 'src/entity/TRNPMSPROPOSAL.entity';
import { TRNPMSPROPOSALATTACH } from 'src/entity/TRNPMSPROPOSALATTACH.entity';
import { TRNPMSPROPOSALPROPOSEDBUDGET } from 'src/entity/TRNPMSPROPOSALPROPOSEDBUDGET.entity';
import { PaginationOptionsInterface } from 'src/pagination/pagination.option.interface';
import { MoreThan, Repository } from 'typeorm';
import { proposalDTO } from './dto/proposal.dto';
import { Pagination } from './proposal-pagination/pagination';
import * as fs from 'fs';
import mime from 'mime';
import { TRNPMSPROPOSALCHANNEL } from 'src/entity/TRNPMSPROPOSALCHANNEL.entity';
import { MSTDOCUMENT_FLOW_MASTER } from 'src/entity/MSTDOCUMENT_FLOW_MASTER.entity';
import { Pagination1 } from './channel-pagination/pagination';
import { CHECKCHANNELPRIORITY } from 'src/entity/CHECKCHANNELPRIORITY.entity';
import { TRNPMSPROPOSALTABLEATTACH } from 'src/entity/TRNPMSPROPOSALTABLEATTACH.entity';
import { TRNPMSPROPOSALFUNDINGAGENCIES } from 'src/entity/TRNPMSPROPOSALFUNDINGAGENCIES.entity';
import { MailService } from '../../mail/mail.service'
import { MSTEMPROLEDEFINE } from '../../entity/MSTEMPROLEDEFINE.entity'
import { MSTFUNDINGAGENCY } from 'src/entity/MSTFUNDINGAGENCY.entity';
import { MSTCOMMDEPARTMENT } from 'src/entity/MSTCOMMDEPARTMENT.entity';
import { TRNPMSPROPOSALPSANCTIONBUDGET } from 'src/entity/TRNPMSPROPOSALPSANCTIONBUDGET.entity';
import { SANCTIONAMOUNT } from 'src/entity/SANCTIONAMOUNT.entity';
var path = require('path');
const ejs = require('ejs');
@Injectable()
export class ProposalService {

  constructor(
    @Inject(MailService)
    private readonly _MailService: MailService,
    @InjectRepository(TRNPMSPROPOSAL) private readonly proposalRepository: Repository<TRNPMSPROPOSAL>,
    @InjectRepository(TRNPMSPROPOSALATTACH) private readonly proAttachmentRepository: Repository<TRNPMSPROPOSALATTACH>,
    @InjectRepository(TRNPMSPROPOSALPROPOSEDBUDGET) private readonly proBudegetRepository: Repository<TRNPMSPROPOSALPROPOSEDBUDGET>,
    @InjectRepository(TRNPMSPROPOSALCHANNEL) private readonly proChannelApproRepository: Repository<TRNPMSPROPOSALCHANNEL>,
    @InjectRepository(MSTDOCUMENT_FLOW_MASTER) private readonly docflowRepository: Repository<MSTDOCUMENT_FLOW_MASTER>,
    @InjectRepository(CHECKCHANNELPRIORITY) private readonly checkChannelRepository: Repository<CHECKCHANNELPRIORITY>,
    @InjectRepository(TRNPMSPROPOSALTABLEATTACH) private readonly TRNPMSPROPOSALTABLEATTACHRepository: Repository<TRNPMSPROPOSALTABLEATTACH>,
    @InjectRepository(TRNPMSPROPOSALFUNDINGAGENCIES) private readonly TRNPMSPROPOSALFUNDINGAGENCIESRepository: Repository<TRNPMSPROPOSALFUNDINGAGENCIES>,
    @InjectRepository(MSTEMPROLEDEFINE) private readonly MSTEMPROLEDEFINERepository: Repository<MSTEMPROLEDEFINE>,
    @InjectRepository(MSTFUNDINGAGENCY) private readonly MSTFUNDINGAGENCYRepository: Repository<MSTFUNDINGAGENCY>,
    @InjectRepository(MSTCOMMDEPARTMENT) private readonly MSTCOMMDEPARTMENTRepository: Repository<MSTCOMMDEPARTMENT>,
    @InjectRepository(TRNPMSPROPOSALPSANCTIONBUDGET) private readonly sanctionBudgetRepository: Repository<TRNPMSPROPOSALPSANCTIONBUDGET>,
    @InjectRepository(SANCTIONAMOUNT) private readonly SANCTIONAMOUNTRepository: Repository<SANCTIONAMOUNT>,

  ) { }

  // Fetch pending data EMP_NO wise
  async load1(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {

    var object = {}
    object['EMP_CODE'] = options.filterData;
    object['STATUS_CODE'] = 0

    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    return new Pagination<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }

  // Fetch data Department wise HOD_APPROVAL = 0 
  async loadPendingHod(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {

    var object = {}
    object['STATUS_CODE'] = 0
    object['HOD_APPROVAL'] = 0
    object['DEPT_CODE'] = options.filterData;

    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    return new Pagination<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }

  async loadApprovedRejectHod(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {

    var object = {}
    object['DEPT_CODE'] = options.filterData;
    object['HOD_APPROVAL'] = 1
    object['STATUS_CODE'] = 0
    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });

    return new Pagination<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }

  async excelData() {
    return await this.proposalRepository.find({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget'],
      order: { TRAN_NO: 'DESC' }
    });
  }

  //  Fetch data Funding Agency wise HOD_APPROVAL = 1 and CHANNEL_APPROVAL_ALLOCATION = 0
  async loadtabledata(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {

    var object = {}
    object['STATUS_CODE'] = 0
    object['HOD_APPROVAL'] = 1
    object['CHANNEL_APPROVAL_ALLOCATION'] = 0
    object['DEPARTMENT_ALLOCATED_TABLE'] = options.filterData;

    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    return new Pagination<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }

  //  Fetch data Funding Agency wise HOD_APPROVAL = 1 and CHANNEL_APPROVAL_ALLOCATION = 0
  async loadtableApproveReject(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {

    var object = {}
    object['DEPARTMENT_ALLOCATED_TABLE'] = options.filterData;
    object['STATUS_CODE'] = 0
    object['CHANNEL_APPROVAL_ALLOCATION'] = 1

    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    return new Pagination<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }

  // Add Proposal
  async addProposal(data) {
    //  console.log("INSERT PROPOSAL HIT");
    // console.log("Document Count:", data?.Document?.length);
    let proposalData = new TRNPMSPROPOSAL();

    proposalData['TRAN_TYPE'] = data.TRAN_TYPE
    proposalData['EMP_CODE'] = data.EMP_CODE
    proposalData['SHORT_NAME'] = data.SHORT_NAME
    proposalData['DEPT_CODE'] = data.DEPT_CODE
    proposalData['SCHEME_CODE'] = data.SCHEME_CODE
    proposalData['PROJECT_NAME'] = data.PROJECT_NAME
    proposalData['AGENCY_CODE'] = data.AGENCY_CODE
    proposalData['PROJECT_PERIOD'] = data.PROJECT_PERIOD
    proposalData['TRAN_AMOUNT'] = data.TRAN_AMOUNT
    proposalData['USER_NAME'] = data.USER_NAME
    proposalData['SYS_DATE'] = new Date()
    proposalData['BUDGET_SANCTION'] = 0
    proposalData['FUNDING_AGENCY_STATUS'] = 0
    proposalData['CHANNEL_APPROVAL_ALLOCATION'] = 0
    proposalData['USER_CODE'] = 0
    proposalData['PROJECT_INCHARGE_ID'] = 1
    proposalData['PI_ALLOC_USER_CODE'] = 0
    proposalData['STATUS_CODE'] = 0
    proposalData['HOD_APPROVAL'] = 0
    proposalData['PROJECT_COMPLETION_STATUS'] = 0
    proposalData['DEPARTMENT_TABLE_ALLOCATION_STATUS'] = 0
    proposalData['HOD_COMMENT'] = data.HOD_COMMENT
    proposalData['PROJECT_YEAR'] = 1

    const add = await this.proposalRepository.insert(proposalData);

    // OLD: data.GRIDDATA.forEach(async (element: any) => { ... })  -> not awaited: the response was sent before the rows
    // were saved and any failure became an unhandled rejection (could crash the server).
    for (const element of data.GRIDDATA) {

      let budget = new TRNPMSPROPOSALPROPOSEDBUDGET();

      budget['TRAN_NO'] = proposalData.TRAN_NO;
      budget['ITEM_TYPE'] = element.ITEM_TYPE;
      budget['ITEM_HEAD_CODE'] = element.ITEM_HEAD_CODE;
      budget['ITEM_HEAD_NAME'] = element.ITEM_HEAD_NAME;
      budget['ITEM_SUB_HEAD_CODE'] = element.ITEM_SUB_HEAD_CODE;
      budget['ITEM_SUB_HEAD_NAME'] = element.ITEM_SUB_HEAD_NAME;
      budget['ITEM_QTY'] = element.ITEM_QTY;
      budget['ITEM_COST'] = element.ITEM_COST;
      budget['YEAR'] = element.YEAR ? String(element.YEAR) : (element.PROJECT_YEAR ? String(element.PROJECT_YEAR) : '1');
      budget['PROJECT_YEAR'] = element.PROJECT_YEAR ? Number(element.PROJECT_YEAR) : (element.YEAR ? Number(element.YEAR) : 1);
      budget['STATUS_CODE'] = 0;
      budget['USER_NAME'] = data.USER_NAME

      await this.proBudegetRepository.insert(budget);
    }

    data.Document.forEach(element => {

      for (const [key, value] of Object.entries(element)) {
        let matches = value.toString().match(/^data:(.+);base64,(.+)$/);
        let response: any = {};

        if (!matches || matches.length !== 3) {
          return null;
        }

        if (!fs.existsSync('upload')) {
          fs.mkdirSync('upload', { recursive: true });
        }

        if (!fs.existsSync(`upload/${proposalData.TRAN_NO}`)) {
          fs.mkdirSync(`upload/${proposalData.TRAN_NO}`, { recursive: true });
        }

        response.type = matches[1];
        response.data = Buffer.from(matches[2], 'base64');

        let mimeType = value.toString().match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0].split("/");

        const buffer = Buffer.from(matches[2]);
        const file_size = (buffer.length / 1e+6).toString();
        const file_name = uniqueFileId();
        const file_path: string = `upload/${proposalData.TRAN_NO}/${file_name}.${mimeType[1]}`;

        fs.writeFile(file_path, response.data, 'base64', function (err) {
          if (err) throw err
        })

        let document = new TRNPMSPROPOSALATTACH()

        document['TRAN_NO'] = proposalData.TRAN_NO
        document['DOC_CODE'] = Number(key)
        document['ATTACH_PATH'] = file_path
        document['STATUS_CODE'] = 0
        document['USER_NAME'] = data.USER_NAME

        const doc = this.proAttachmentRepository.insert(document)
      }
    });

    var object = {}
    object['EmpRoleID'] = 7

    let userdata = await this.MSTEMPROLEDEFINERepository.createQueryBuilder('user')
      .leftJoinAndSelect('user.empRole', 'empRole')
      .leftJoinAndSelect('user.employeeid', 'employeeid')
      .where(object)
      .andWhere("employeeid.DPT_CODE = :code", { code: data.DEPT_CODE })
      .getOne()

    let funding = await this.MSTFUNDINGAGENCYRepository.findOne({ where: { CODE: data.AGENCY_CODE } })
    let department = await this.MSTCOMMDEPARTMENTRepository.findOne({ where: { CODE: data.DEPT_CODE } })
    const data1 = {
      object: {
        "projectName": data.PROJECT_NAME,
        "fundingAgencyName": funding.NAME,
        "piname": data.SHORT_NAME,
        "deptName": department.NAME,
      },
    };

    // const filePathName = path.resolve(__dirname, './template/piemail.ejs');
    // const htmlString = fs.readFileSync(filePathName).toString();

    // const ejsData = await ejs.render(htmlString, data1, function (res, req) {
    //   res.render('', data)
    // });


    // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata.employeeid['EMAIL'])

    return data;
  }

  // Fetch single record bu Tran_no
  async edit(TRAN_NO): Promise<TRNPMSPROPOSAL> {

    let newdata = await this.proposalRepository.findOne({ where: TRAN_NO, relations: ['tranType', 'department', 'scheme', 'funAjency', 'budgethead', 'proposalAttachment', 'proposalAttachment.document', 'proposedBudget', 'fundingAgency', 'fundingAgencyAttach', 'fundingAgencyAttach.fundingAgencyAttachDoc', 'itemTran', 'itemTran.ItemPermission', 'fellowTran', 'fellowTran.fellowI', 'SanctionBudgetTran', 'SanctionBudgetTran.SanctionBudgetItem', 'SanctionBudgetTran.SanctionBudgetItemSubHead', 'travelNameTran', 'travelNameTran.travelName', 'estTravelTranNo', 'estTravelAttach', 'tableattach', 'tableattach.tableAttachDoc', 'sancamount'] });

    // console.log(newdata)
    return newdata
    // relations: [],


  }

  async editCheck(TRAN_NO): Promise<TRNPMSPROPOSAL> {

    let newdata = await this.proposalRepository.findOne({ where: TRAN_NO, relations: ['travelNameTran'] });
    return newdata
  }

  // Approve / Reject proposal by HOD
  async approveRejectHOD(data) {

    let date = new Date()
    var object = {}
    object['EmpRoleID'] = 6

    let userdata1 = await this.proposalRepository.findOne({
      relations: ['emp', 'department', 'funAjency'],
      where: {
        TRAN_NO: data.TRAN_NO
      }
    })

    let userdata = await this.MSTEMPROLEDEFINERepository.createQueryBuilder('user')
      .leftJoinAndSelect('user.empRole', 'empRole')
      .leftJoinAndSelect('user.employeeid', 'employeeid')
      .leftJoinAndSelect('employeeid.table', 'table')
      .where(object)
      .andWhere("table.CODE = :code", { code: data.AGENCY_CODE })
      .getOne()

    let proposalData = new TRNPMSPROPOSAL();

    proposalData['HOD_APPROVAL'] = data.HOD_APPROVAL;
    proposalData['DEPARTMENT_TABLE_ALLOCATION_DATE'] = date;
    proposalData['HOD_COMMENT'] = data.HOD_COMMENT;
    if (userdata && userdata.employeeid) {
      proposalData['DEPARTMENT_ALLOCATED_TABLE'] = userdata.employeeid['EMP_CODE'];
    }
    proposalData['CHANNEL_APPROVAL_ALLOCATION'] = 0;

    const add = await this.proposalRepository.update(data.TRAN_NO, proposalData);

    const data1 = {
      object: {
        "projectName": userdata1.PROJECT_NAME,
        "fundingAgencyName": userdata1.funAjency['NAME'],
        "piname": userdata1.SHORT_NAME,
        "deptName": userdata1.department['NAME'],
      },
    };

    if (data.HOD_APPROVAL == 1) {

      // const filePathName = path.resolve(__dirname, './template/hodapprovedemail.ejs');
      // const htmlString = fs.readFileSync(filePathName).toString();

      // const ejsData = await ejs.render(htmlString, data1, function (res, req) {
      //   res.render('', data1)
      // });

      // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata.employeeid['EMAIL'])

    } else {

      // const filePathName = path.resolve(__dirname, './template/hodrejectedemail.ejs');
      // const htmlString = fs.readFileSync(filePathName).toString();

      // const ejsData = await ejs.render(htmlString, data1, function (res, req) {
      //   res.render('', data1)
      // });

      // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata1.emp['EMAIL'])
    }

    // return add
  }

  //Approve / Reject proposal by Table
  async allocatechannelApprovalTable(data) {

    let date = new Date()

    var object = {}
    object['EmpRoleID'] = 7

    let userdata = await this.MSTEMPROLEDEFINERepository.createQueryBuilder('user')
      // .leftJoinAndSelect('user.empRole', 'empRole')
      .leftJoinAndSelect('user.employeeid', 'employeeid')
      .where("user.EmpRoleID = :role", { role: 7 })
      .andWhere("employeeid.DPT_CODE = :code", { code: data.DPT_CODE })
      .getOne()


    let userdata1 = await this.MSTEMPROLEDEFINERepository.findOne({
      relations: ['employeeid'],
      where: {
        EmpRoleID: 9
      }
    })

    let proposalData = new TRNPMSPROPOSAL();

    proposalData['CHANNEL_APPROVAL_ALLOCATION'] = data.CHANNEL_APPROVAL_ALLOCATION
    proposalData['CHANNEL_APPROVAL_ALLOCATION_DATE'] = date
    proposalData['TABLE_COMMENT'] = data.TABLE_COMMENT
    proposalData['TABLE_NAME'] = data.TABLE_NAME
    proposalData['STATUS_CODE'] = 0

    if (data.CHANNEL_APPROVAL_ALLOCATION == 2) {
      proposalData['HOD_APPROVAL'] = 0
      proposalData['DEPARTMENT_TABLE_ALLOCATION_DATE'] = date
      proposalData['HOD_COMMENT'] = ''


      // proposalData['DEPARTMENT_TABLE_ALLOCATION_STATUS'] = 0
      // proposalData['DEPARTMENT_TABLE_ALLOCATION_DATE'] = date
      // proposalData['DEPT_COMMENT'] = ''
    }

    const add = this.proposalRepository.update(data.TRAN_NO, proposalData);

    data.Document.forEach(element => {

      for (const [key, value] of Object.entries(element)) {

        let matches = value.toString().match(/^data:(.+);base64,(.+)$/);
        let response: any = {};

        if (!matches || matches.length !== 3) {
          return null;
        }

        if (!fs.existsSync('upload')) {
          fs.mkdirSync('upload', { recursive: true });
        }

        if (!fs.existsSync(`upload/${data.TRAN_NO}`)) {
          fs.mkdirSync(`upload/${data.TRAN_NO}`, { recursive: true });
        }

        response.type = matches[1];
        response.data = Buffer.from(matches[2], 'base64');
        let mimeType = value.toString().match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0].split("/");
        const buffer = Buffer.from(matches[2]);
        const file_size = (buffer.length / 1e+6).toString();
        const file_name = uniqueFileId();
        const file_path: string = `upload/${data.TRAN_NO}/${file_name}_tableLetter.${mimeType[1]}`;

        fs.writeFile(file_path, response.data, 'base64', function (err) {
          if (err) throw err
        })

        let document = new TRNPMSPROPOSALTABLEATTACH()

        document['TRAN_NO'] = data.TRAN_NO
        document['DOC_CODE'] = Number(key)
        document['ATTACH_PATH'] = file_path
        document['STATUS_CODE'] = 0
        document['USER_NAME'] = data.USER_NAME

        const doc = this.TRNPMSPROPOSALTABLEATTACHRepository.insert(document)
      }
    });

    let proposal = await this.proposalRepository.findOne({
      relations: ['emp', 'department', 'funAjency'],
      where: {
        TRAN_NO: data.TRAN_NO
      }
    })

    const data1 = {
      object: {
        "projectName": proposal.PROJECT_NAME,
        "fundingAgencyName": proposal.funAjency['NAME'],
        "piname": proposal.SHORT_NAME,
        "deptName": proposal.department['NAME'],
      },
    };


    if (data.CHANNEL_APPROVAL_ALLOCATION == 1) {

      // const filePathName = path.resolve(__dirname, './template/tableapprovedemail.ejs');
      // const htmlString = fs.readFileSync(filePathName).toString();

      // const ejsData = await ejs.render(htmlString, data1, function (res, req) {
      //   res.render('', data1)
      // });

      // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata1.employeeid['EMAIL'])

    } else {
      // const filePathName = path.resolve(__dirname, './template/tablerejectedemail.ejs');
      // const htmlString = fs.readFileSync(filePathName).toString();

      // const ejsData = await ejs.render(htmlString, data1, function (res, req) {
      //   res.render('', data1)
      // });

      // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata.employeeid['EMAIL'])

    }
    return add
  }

  // Approved By Channel
  async approve(data) {

    let proposal = await this.proposalRepository.findOne({
      relations: ['emp', 'department', 'funAjency'],
      where: {
        TRAN_NO: data.TRAN_NO
      }
    })


    const data2 = {
      object: {
        "projectName": proposal.PROJECT_NAME,
        "fundingAgencyName": proposal.funAjency['NAME'],
        "piname": proposal.SHORT_NAME,
        "deptName": proposal.department['NAME'],
      },
    };

    if (data.Priority == 9) {

      let Channel = new CHECKCHANNELPRIORITY();

      let newaddData = await this.checkChannelRepository.find({
        where: {
          TRAN_NO: data.TRAN_NO,
          TRAN_TYPE_CODE: data.TRAN_TYPE_CODE,
          ITEM_CODE: data.CODE
        }
      })
      if (newaddData.length == 0) {

        let Channel = new CHECKCHANNELPRIORITY();


        Channel['TRAN_NO'] = data.TRAN_NO
        Channel['APPROVED_LAST_PRIORITY'] = data.APPROVED_LAST_PRIORITY
        Channel['TRAN_TYPE_CODE'] = data.TRAN_TYPE_CODE
        Channel['STATUS_CODE'] = 0

        const addData = await this.checkChannelRepository.insert(Channel);
      } else {
        let data1 = await this.checkChannelRepository.createQueryBuilder("priority")
          .update(CHECKCHANNELPRIORITY)
          .set({
            APPROVED_LAST_PRIORITY: data.APPROVED_LAST_PRIORITY
          })
          .where("CODE = :CODE", { CODE: newaddData[0].CODE })
          .execute();
      }

      let proposalChannel = new TRNPMSPROPOSALCHANNEL();

      proposalChannel['TRAN_NO'] = data.TRAN_NO
      proposalChannel['EMP_CODE'] = data.EMP_CODE
      proposalChannel['Priority'] = data.Priority
      proposalChannel['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
      proposalChannel['EMP_NAME'] = data.EMP_NAME
      proposalChannel['DATE'] = data.DATE
      proposalChannel['STATUS_CODE'] = 1
      proposalChannel['USER_NAME'] = data.USER_NAME
      proposalChannel['CHANN_COMMENT'] = data.CHANN_COMMENT

      const result = await this.proChannelApproRepository.save(proposalChannel);

      let data1 = await this.proposalRepository.createQueryBuilder("proposal")
        .update(TRNPMSPROPOSAL)
        .set({
          STATUS_CODE: 0
        })
        .where("TRAN_NO = :TRAN_NO", { TRAN_NO: data.TRAN_NO })
        .execute();

      var object = {}

      let userdata = await this.MSTEMPROLEDEFINERepository.createQueryBuilder('user')
        .leftJoinAndSelect('user.employeeid', 'employeeid')
        .where("user.EmpRoleID = :code", { code: 10 })
        .getOne()

      // const filePathName = path.resolve(__dirname, './template/superintendentapprovedemail.ejs');
      // const htmlString = fs.readFileSync(filePathName).toString();

      // const ejsData = await ejs.render(htmlString, data2, function (res, req) {
      //   res.render('', data2)
      // });
      // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata.employeeid['EMAIL'])

    } else {

      let addData = await this.checkChannelRepository.findOne({
        where: {
          TRAN_NO: data.TRAN_NO,
          TRAN_TYPE_CODE: 1
        }
      })

      const isFinalApproval = (addData && addData.APPROVED_LAST_PRIORITY == data.Priority) || data.Priority == 13;
      if (isFinalApproval) {
        let data1 = await this.proposalRepository.createQueryBuilder("proposal")
          .update(TRNPMSPROPOSAL)
          .set({
            STATUS_CODE: 1,
            FUNDING_AGENCY_STATUS: 1
          })
          .where("TRAN_NO = :TRAN_NO", { TRAN_NO: data.TRAN_NO })
          .execute();

        let proposalChannel = new TRNPMSPROPOSALCHANNEL();

        proposalChannel['TRAN_NO'] = data.TRAN_NO
        proposalChannel['EMP_CODE'] = data.EMP_CODE
        proposalChannel['Priority'] = data.Priority
        proposalChannel['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
        proposalChannel['EMP_NAME'] = data.EMP_NAME
        proposalChannel['DATE'] = data.DATE
        proposalChannel['STATUS_CODE'] = 1
        proposalChannel['USER_NAME'] = data.USER_NAME
        proposalChannel['CHANN_COMMENT'] = data.CHANN_COMMENT

        const add = await this.proChannelApproRepository.insert(proposalChannel);

        // Auto-sync proposed budget into sanction tables and link sanction attachment
        await this.syncSanctionBudgetOnApproval(data.TRAN_NO, data.USER_NAME);

        if (data.Priority == 10) {

          let userdata1 = await this.proposalRepository.findOne({
            relations: ['emp'],
            where: {
              TRAN_NO: data.TRAN_NO
            }
          })

          // const filePathName = path.resolve(__dirname, './template/assistantregistrarapprovedemail.ejs');
          // const htmlString = fs.readFileSync(filePathName).toString();

          // const ejsData = await ejs.render(htmlString, data2, function (res, req) {
          //   res.render('', data2)
          // });

          // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata1.emp['EMAIL'])

        } else if (data.Priority == 11) {

          let userdata1 = await this.proposalRepository.findOne({
            relations: ['emp'],
            where: {
              TRAN_NO: data.TRAN_NO
            }
          })

          // const filePathName = path.resolve(__dirname, './template/deputyregistrarapprovedemail.ejs');
          // const htmlString = fs.readFileSync(filePathName).toString();

          // const ejsData = await ejs.render(htmlString, data2, function (res, req) {
          //   res.render('', data2)
          // });

          // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata1.emp['EMAIL'])

        } else if (data.Priority == 12) {


          let userdata1 = await this.proposalRepository.findOne({
            relations: ['emp'],
            where: {
              TRAN_NO: data.TRAN_NO
            }
          })

          // const filePathName = path.resolve(__dirname, './template/provicechancellorapprovedemail.ejs');
          // const htmlString = fs.readFileSync(filePathName).toString();

          // const ejsData = await ejs.render(htmlString, data2, function (res, req) {
          //   res.render('', data2)
          // });

          // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata1.emp['EMAIL'])

        } else if (data.Priority == 13) {

          let userdata1 = await this.proposalRepository.findOne({
            relations: ['emp'],
            where: {
              TRAN_NO: data.TRAN_NO
            }
          })

          // const filePathName = path.resolve(__dirname, './template/vicechancellorapprovedemail.ejs');
          // const htmlString = fs.readFileSync(filePathName).toString();

          // const ejsData = await ejs.render(htmlString, data2, function (res, req) {
          //   res.render('', data2)
          // });

          // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata1.emp['EMAIL'])

        }


      } else {

        let proposalChannel = new TRNPMSPROPOSALCHANNEL();

        proposalChannel['TRAN_NO'] = data.TRAN_NO
        proposalChannel['EMP_CODE'] = data.EMP_CODE
        proposalChannel['Priority'] = data.Priority
        proposalChannel['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
        proposalChannel['EMP_NAME'] = data.EMP_NAME
        proposalChannel['DATE'] = data.DATE
        proposalChannel['STATUS_CODE'] = 1
        proposalChannel['USER_NAME'] = data.USER_NAME
        proposalChannel['CHANN_COMMENT'] = data.CHANN_COMMENT

        const add = await this.proChannelApproRepository.insert(proposalChannel);

        let data1 = await this.proposalRepository.createQueryBuilder("proposal")
          .update(TRNPMSPROPOSAL)
          .set({
            STATUS_CODE: 0
          })
          .where("TRAN_NO = :TRAN_NO", { TRAN_NO: data.TRAN_NO })
          .execute();

        if (data.Priority == 10) {

          let userdata = await this.MSTEMPROLEDEFINERepository.createQueryBuilder('user')
            .leftJoinAndSelect('user.employeeid', 'employeeid')
            .where("user.EmpRoleID = :code", { code: 11 })
            .getOne()

          // const filePathName = path.resolve(__dirname, './template/assistantregistrarapprovedemail.ejs');
          // const htmlString = fs.readFileSync(filePathName).toString();

          // const ejsData = await ejs.render(htmlString, data2, function (res, req) {
          //   res.render('', data2)
          // });

          // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata.employeeid['EMAIL'])

        } else if (data.Priority == 11) {

          let userdata = await this.MSTEMPROLEDEFINERepository.createQueryBuilder('user')
            .leftJoinAndSelect('user.employeeid', 'employeeid')
            .where("user.EmpRoleID = :code", { code: 12 })
            .getOne()

          // const filePathName = path.resolve(__dirname, './template/deputyregistrarapprovedemail.ejs');
          // const htmlString = fs.readFileSync(filePathName).toString();

          // const ejsData = await ejs.render(htmlString, data2, function (res, req) {
          //   res.render('', data2)
          // });

          // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata.employeeid['EMAIL'])

        } else if (data.Priority == 12) {


          let userdata = await this.MSTEMPROLEDEFINERepository.createQueryBuilder('user')
            .leftJoinAndSelect('user.employeeid', 'employeeid')
            .where("user.EmpRoleID = :code", { code: 13 })
            .getOne()

          // const filePathName = path.resolve(__dirname, './template/provicechancellorapprovedemail.ejs');
          // const htmlString = fs.readFileSync(filePathName).toString();

          // const ejsData = await ejs.render(htmlString, data2, function (res, req) {
          //   res.render('', data2)
          // });

          // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata.employeeid['EMAIL'])

        } else if (data.Priority == 13) {

          let userdata1 = await this.proposalRepository.findOne({
            relations: ['emp'],
            where: {
              TRAN_NO: data.TRAN_NO
            }
          })

          // const filePathName = path.resolve(__dirname, './template/vicechancellorapprovedemail.ejs');
          // const htmlString = fs.readFileSync(filePathName).toString();

          // const ejsData = await ejs.render(htmlString, data2, function (res, req) {
          //   res.render('', data2)
          // });

          // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata1.emp['EMAIL'])

        }
      }
    }

    return data;
  }

  // Rejevted By Channel
  async reject(data) {

    let result = await this.docflowRepository.find({
      where: {
        ROLE_ID: MoreThan(data.role)
      }
    })

    if (result.length != 0) {

      if (data.Priority == 9) {

        let date = new Date()

        let data1 = await this.proposalRepository.createQueryBuilder("proposal")
          .update(TRNPMSPROPOSAL)
          .set({
            STATUS_CODE: 2,
            CHANNEL_APPROVAL_ALLOCATION: 2,
            CHANNEL_APPROVAL_ALLOCATION_DATE: date
          })
          .where("TRAN_NO = :TRAN_NO", { TRAN_NO: data.TRAN_NO })
          .execute();

        let proposalChannel = new TRNPMSPROPOSALCHANNEL();

        proposalChannel['TRAN_NO'] = data.TRAN_NO
        proposalChannel['EMP_CODE'] = data.EMP_CODE
        proposalChannel['Priority'] = data.Priority
        proposalChannel['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
        proposalChannel['EMP_NAME'] = data.EMP_NAME
        proposalChannel['DATE'] = data.DATE
        proposalChannel['STATUS_CODE'] = 2
        proposalChannel['CHANN_COMMENT'] = data.CHANN_COMMENT
        const add = await this.proChannelApproRepository.insert(proposalChannel);

      } else {

        let data1 = await this.proposalRepository.createQueryBuilder("proposal")
          .update(TRNPMSPROPOSAL)
          .set({
            STATUS_CODE: 2
          })
          .where("TRAN_NO = :TRAN_NO", { TRAN_NO: data.TRAN_NO })
          .execute();

        let proposalChannel = new TRNPMSPROPOSALCHANNEL();

        proposalChannel['TRAN_NO'] = data.TRAN_NO
        proposalChannel['EMP_CODE'] = data.EMP_CODE
        proposalChannel['Priority'] = data.Priority
        proposalChannel['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
        proposalChannel['EMP_NAME'] = data.EMP_NAME
        proposalChannel['DATE'] = data.DATE
        proposalChannel['STATUS_CODE'] = 2
        proposalChannel['CHANN_COMMENT'] = data.CHANN_COMMENT
        const add = await this.proChannelApproRepository.insert(proposalChannel);
      }

    } else {

      if (data.Priority == 9) {

        let date = new Date()

        let data1 = await this.proposalRepository.createQueryBuilder("proposal")
          .update(TRNPMSPROPOSAL)
          .set({
            STATUS_CODE: 2,
            CHANNEL_APPROVAL_ALLOCATION: 2,
            CHANNEL_APPROVAL_ALLOCATION_DATE: date
          })
          .where("TRAN_NO = :TRAN_NO", { TRAN_NO: data.TRAN_NO })
          .execute();

        let proposalChannel = new TRNPMSPROPOSALCHANNEL();
        proposalChannel['TRAN_NO'] = data.TRAN_NO
        proposalChannel['EMP_CODE'] = data.EMP_CODE
        proposalChannel['Priority'] = data.Priority
        proposalChannel['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
        proposalChannel['EMP_NAME'] = data.EMP_NAME
        proposalChannel['DATE'] = data.DATE
        proposalChannel['STATUS_CODE'] = 2
        proposalChannel['CHANN_COMMENT'] = data.CHANN_COMMENT
        const add = await this.proChannelApproRepository.insert(proposalChannel);

      } else {

        let data1 = await this.proposalRepository.createQueryBuilder("proposal")
          .update(TRNPMSPROPOSAL)
          .set({
            STATUS_CODE: 2
          })
          .where("TRAN_NO = :TRAN_NO", { TRAN_NO: data.TRAN_NO })
          .execute();

        let proposalChannel = new TRNPMSPROPOSALCHANNEL();

        proposalChannel['TRAN_NO'] = data.TRAN_NO
        proposalChannel['EMP_CODE'] = data.EMP_CODE
        proposalChannel['Priority'] = data.Priority
        proposalChannel['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
        proposalChannel['EMP_NAME'] = data.EMP_NAME
        proposalChannel['DATE'] = data.DATE
        proposalChannel['STATUS_CODE'] = 2
        proposalChannel['CHANN_COMMENT'] = data.CHANN_COMMENT

        const add = await this.proChannelApproRepository.insert(proposalChannel);
      }
    }
    return data;
  }







  async load(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {

    var object = {}
    object['STATUS_CODE'] = 0
    object['DEPARTMENT_TABLE_ALLOCATION_STATUS'] = 0
    object['HOD_APPROVAL'] = 1

    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    return new Pagination<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }


  allocatechannelApproval(data) {
    let date = new Date();
    let proposalData = new TRNPMSPROPOSAL();
    proposalData['DEPARTMENT_TABLE_ALLOCATION_STATUS'] = data.DEPARTMENT_TABLE_ALLOCATION_STATUS;
    proposalData['DEPARTMENT_TABLE_ALLOCATION_DATE'] = date;
    proposalData['DEPARTMENT_ALLOCATED_TABLE'] = data.DEPARTMENT_ALLOCATED_TABLE;
    proposalData['DEPT_COMMENT'] = data.DEPT_COMMENT;

    if (data.DEPARTMENT_TABLE_ALLOCATION_STATUS == 2) {
      proposalData['HOD_APPROVAL'] = 0;
      proposalData['HOD_APPROVAL_DATE'] = date;
      proposalData['HOD_COMMENT'] = '';
      proposalData['CHANNEL_APPROVAL_ALLOCATION'] = 2;
    }

    return this.proposalRepository.update(data.TRAN_NO, proposalData);
  }

  // allocatechannelApprovalTable(data) {
  //   let date = new Date();
  //   let proposalData = new TRNPMSPROPOSAL();
  //   proposalData['CHANNEL_APPROVAL_ALLOCATION'] = data.CHANNEL_APPROVAL_ALLOCATION || data.DEPARTMENT_TABLE_ALLOCATION_STATUS || 2;
  //   proposalData['CHANNEL_APPROVAL_ALLOCATION_DATE'] = date;
  //   proposalData['DEPT_COMMENT'] = data.DEPT_COMMENT;

  //   if (data.CHANNEL_APPROVAL_ALLOCATION == 2 || data.DEPARTMENT_TABLE_ALLOCATION_STATUS == 2) {
  //     proposalData['HOD_APPROVAL'] = 0;
  //     proposalData['HOD_APPROVAL_DATE'] = date;
  //     proposalData['HOD_COMMENT'] = '';
  //     proposalData['CHANNEL_APPROVAL_ALLOCATION'] = 2;
  //   }

  //   return this.proposalRepository.update(data.TRAN_NO, proposalData);
  // }


  async updateProposal(proposal: proposalDTO) {
    let proposalData = new TRNPMSPROPOSAL();
    proposalData['TRAN_TYPE'] = proposal.TRAN_TYPE
    proposalData['SHORT_NAME'] = proposal.SHORT_NAME
    proposalData['DEPT_CODE'] = proposal.DEPT_CODE
    proposalData['SCHEME_CODE'] = proposal.SCHEME_CODE
    proposalData['PROJECT_NAME'] = proposal.PROJECT_NAME
    proposalData['AGENCY_CODE'] = proposal.AGENCY_CODE
    proposalData['PROJECT_PERIOD'] = proposal.PROJECT_PERIOD
    proposalData['TRAN_AMOUNT'] = proposal.TRAN_AMOUNT
    proposalData['USER_NAME'] = proposal.USER_NAME
    proposalData['FUNDING_AGENCY_STATUS'] = 0
    proposalData['CHANNEL_APPROVAL_ALLOCATION'] = 0
    proposalData['DEPT_COMMENT'] = ''
    proposalData['USER_CODE'] = 0
    proposalData['PI_ALLOC_USER_CODE'] = 0
    proposalData['STATUS_CODE'] = 0
    proposalData['HOD_APPROVAL'] = 0
    proposalData['HOD_COMMENT'] = ''

    const add = await this.proposalRepository.update(proposal.TRAN_NO, proposalData);

    // OLD: forEach(async ...) for both loops: delete and save ran concurrently and un-awaited (race on edited rows)
    for (const element of proposal.delgriddata) {
      if (element.CODE != undefined || element.CODE != null) {
        let result = await this.proBudegetRepository.delete({ CODE: element.CODE });
      }
    }

    for (const element of proposal.GRIDDATA as any[]) {
      let budget = new TRNPMSPROPOSALPROPOSEDBUDGET();

      budget['TRAN_NO'] = proposal.TRAN_NO;
      budget['ITEM_TYPE'] = element.ITEM_TYPE;
      budget['ITEM_HEAD_CODE'] = element.ITEM_HEAD_CODE;
      budget['ITEM_HEAD_NAME'] = element.ITEM_HEAD_NAME;
      budget['ITEM_SUB_HEAD_CODE'] = element.ITEM_SUB_HEAD_CODE;
      budget['ITEM_SUB_HEAD_NAME'] = element.ITEM_SUB_HEAD_NAME;
      budget['ITEM_QTY'] = element.ITEM_QTY;
      budget['ITEM_COST'] = element.ITEM_COST;
      budget['YEAR'] = element.YEAR ? String(element.YEAR) : (element.PROJECT_YEAR ? String(element.PROJECT_YEAR) : '1');
      budget['PROJECT_YEAR'] = element.PROJECT_YEAR ? Number(element.PROJECT_YEAR) : (element.YEAR ? Number(element.YEAR) : 1);
      budget['USER_NAME'] = element.USER_NAME
      budget['CODE'] = element.CODE;
      budget['STATUS_CODE'] = 0;

      await this.proBudegetRepository.save(budget);

    }

    // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
    await Promise.all((proposal.Document).map(async (element) => {

      for (const [key, value] of Object.entries(element)) {
        let matches = value.toString().match(/^data:(.+);base64,(.+)$/);
        let response: any = {};
        if (!matches || matches.length !== 3) {
          return null;
        }

        if (!fs.existsSync('upload')) {
          fs.mkdirSync('upload', { recursive: true });
        }
        if (!fs.existsSync(`upload/${proposal.TRAN_NO}`)) {
          fs.mkdirSync(`upload/${proposal.TRAN_NO}`, { recursive: true });


          response.type = matches[1];

          response.data = Buffer.from(matches[2], 'base64');
          // const ext = mime.extension(response.type);

          // base64 encoded data doesn't contain commas
          let mimeType = value.toString().match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0].split("/");

          const buffer = Buffer.from(matches[2]);
          const file_size = (buffer.length / 1e+6).toString();
          const file_name = uniqueFileId();
          const file_path: string = `upload/${proposal.TRAN_NO}/${file_name}.${mimeType[1]}`;
          fs.writeFile(file_path, response.data, 'base64', function (err) {
            if (err) throw err
          })

          let document = new TRNPMSPROPOSALATTACH()
          document['TRAN_NO'] = proposal.TRAN_NO
          document['DOC_CODE'] = Number(key)
          document['ATTACH_PATH'] = file_path
          document['STATUS_CODE'] = 0
          document['USER_NAME'] = proposal.USER_NAME
          const doc = this.proAttachmentRepository.insert(document)

        }
        else {
          response.type = matches[1];
          response.data = Buffer.from(matches[2], 'base64');
          // const ext = mime.extension(response.type);
          // base64 encoded data doesn't contain commas
          let mimeType = value.toString().match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0].split("/");

          const buffer = Buffer.from(matches[2]);
          const file_size = (buffer.length / 1e+6).toString();
          const file_name = uniqueFileId();
          const file_path: string = `upload/${proposal.TRAN_NO}/${file_name}.${mimeType[1]}`;
          fs.writeFile(file_path, response.data, 'base64', function (err) {
            if (err) throw err
          })

          let data = await this.proAttachmentRepository.createQueryBuilder("doc")
            .update(TRNPMSPROPOSALATTACH)
            .set({
              ATTACH_PATH: file_path
            })
            .where("TRAN_NO = :TRAN_NO", { TRAN_NO: proposal.TRAN_NO })
            .andWhere("DOC_CODE=:DOC_CODE", { DOC_CODE: Number(key) })
            .execute();
          if (data.affected == 0) {
            let document = new TRNPMSPROPOSALATTACH()
            document['TRAN_NO'] = proposal.TRAN_NO
            document['DOC_CODE'] = Number(key)
            document['ATTACH_PATH'] = file_path
            document['STATUS_CODE'] = 0
            document['USER_NAME'] = proposal.USER_NAME
            // NEW BUG FIX: the row was built but never saved, so a document added while editing was lost
            await this.proAttachmentRepository.insert(document)
          }
        }
      }
    }));
    return proposal;

  }

  getAllPendingApproval() {
    return this.proposalRepository.find({
      relations: ['tranType', 'tranSubType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget'],
      order: {
        TRAN_NO: 'DESC'
      },
      where: { STATUS_CODE: 0 }
    })
  }

  async loadrejecthod(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {

    var object = {}
    object['HOD_APPROVAL'] = 2


    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    return new Pagination<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }
  async loadrejectDept(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {

    var object = {}
    object['CHANNEL_APPROVAL_ALLOCATION'] = 2
    object['STATUS_CODE'] = 0
    if (options.DeptCode) {
      object['DEPT_CODE'] = options.DeptCode;
    }
    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    return new Pagination<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }

  async loadRejectForChannel(options: PaginationOptionsInterface,): Promise<Pagination1<TRNPMSPROPOSALCHANNEL[]>> {

    var object = {}
    object['STATUS_CODE'] = 2

    const [data, recordsTotal] = await this.proChannelApproRepository.findAndCount({
      relations: ['channel', 'channel.tranType', 'channel.department', 'channel.scheme', 'channel.funAjency', 'channel.proposedBudget'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    return new Pagination1<TRNPMSPROPOSALCHANNEL[]>({
      data,
      recordsTotal,
    });
  }

  async loadRejectForhod(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {

    var object = {}

    object['EMP_CODE'] = options.filterData;
    object['HOD_APPROVAL'] = 2


    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    return new Pagination<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }
  async loadrejectDeptEmp(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {

    var object = {}

    object['EMP_CODE'] = options.filterData;
    object['CHANNEL_APPROVAL_ALLOCATION'] = 2


    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    return new Pagination<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }
  async loadRejectForChannelEMP(options: PaginationOptionsInterface,): Promise<Pagination1<TRNPMSPROPOSALCHANNEL[]>> {

    var object = {}
    object['STATUS_CODE'] = 2
    object['EMP_CODE'] = options.filterData

    const [data, recordsTotal] = await this.proChannelApproRepository.findAndCount({
      relations: ['channel', 'channel.tranType', 'channel.department', 'channel.scheme', 'channel.funAjency', 'channel.proposedBudget'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    return new Pagination1<TRNPMSPROPOSALCHANNEL[]>({
      data,
      recordsTotal,
    });
  }

  async loadPendingChannel(options: PaginationOptionsInterface,): Promise<Pagination1<TRNPMSPROPOSALCHANNEL[]>> {

    var object = {}
    object['STATUS_CODE'] = 0


    const [data, recordsTotal] = await this.proChannelApproRepository.findAndCount({
      relations: ['channel', 'channel.tranType', 'channel.department', 'channel.scheme', 'channel.funAjency', 'channel.proposedBudget'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    return new Pagination1<TRNPMSPROPOSALCHANNEL[]>({
      data,
      recordsTotal,
    });
  }



  async loadAlloChannel(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {
    var object = {};
    object['STATUS_CODE'] = 1
    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    return new Pagination<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }



  async loadAlloChannelEmp(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {
    var object = {};
    object['STATUS_CODE'] = 1
    object['EMP_CODE'] = options.filterData
    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    return new Pagination<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }

  async loadAlloChannelEmpTravel(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {
    var object = {};
    object['STATUS_CODE'] = 1
    object['EMP_CODE'] = options.filterData
    let [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'SanctionBudgetTran', 'budgethead', 'budgetTran'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    let count = 0
    let data1 = []


    data.forEach(element => {
      console.log("Travelling Data", element)

      if (element.budgetTran.length != 0) {
        if (element.budgetTran.find(data => data['STATUS_CODE'] == 1)) {
          data1.push(element)
          count = count + 1
        }
      }
    });
    data = data1
    recordsTotal = count
    return new Pagination<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }

  // async loadAlloChannelEmpOther(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {
  //   var object = {};
  //   // object['STATUS_CODE'] = 1
  //   object['EMP_CODE'] = options.filterData
  //   let [data, recordsTotal] = await this.proposalRepository.findAndCount({
  //     relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'SanctionBudgetTran', 'budgethead'],
  //     take: options.limit,
  //     skip: options.page,
  //     where: object,
  //     order: { TRAN_NO: 'DESC' }
  //   });
  //   let count = 0
  //   let data1 = []

  //   data.forEach(element => {
  //     if (element.budgethead.length != 0) {
  //       data1.push(element)
  //       count = count + 1
  //     }
  //   });
  //   data = data1
  //   recordsTotal = count
  //   return new Pagination<TRNPMSPROPOSAL[]>({
  //     data,
  //     recordsTotal,
  //   });
  // }


  async checkDepartmentApprov(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {
    var object = {}
    object['CHANNEL_APPROVAL_ALLOCATION'] = 1
    object['STATUS_CODE'] = 0
    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });

    return new Pagination<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }

  async checkDepartmentApprovEMP(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {
    var object = {}
    object['CHANNEL_APPROVAL_ALLOCATION'] = 1
    object['STATUS_CODE'] = 0
    object['EMP_CODE'] = options.filterData
    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    return new Pagination<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }

  async checkStatusCodeOne() {
    var object = {}
    object['STATUS_CODE'] = 1
    let fetchData = await this.proposalRepository.find({
      where: object,
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget'],
    })
    return fetchData
  }

  async checkStatusCodeTwo() {
    var object = {}
    object['STATUS_CODE'] = 2
    let fetchData = await this.proposalRepository.find({
      where: object,
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget'],
    })
    return fetchData
  }

  async checkStatusCodeOneWithTranNo(TRAN_NO) {
    var object = {}
    object['STATUS_CODE'] = 1
    let fetchData = await this.proposalRepository.findOne({
      where: { ...TRAN_NO, ...object },
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget'],
    })
    return fetchData
  }

  async checkStatusCodeTwoWithTranNo(TRAN_NO) {
    var object = {}
    object['STATUS_CODE'] = 2
    let fetchData = await this.proposalRepository.findOne({
      where: { ...TRAN_NO, ...object },
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget'],
    })
    return fetchData
  }



  getChannelApproveData(TRAN_NO) {
    let data = this.proChannelApproRepository.find({ where: TRAN_NO });
    return data
  }

  async getChannelPriorityData(TRAN_NO) {
    let data = await this.checkChannelRepository.find({
      where: {
        TRAN_NO: Number(TRAN_NO.TRAN_NO),
        TRAN_TYPE_CODE: 1
      } // NEW: relations: ['mstDocFlowMasterRole'] removed - CHECKCHANNELPRIORITY has no such relation, so the call always failed with HTTP 500
    });
    return data
  }






  //status code 1 datatable api
  async statusCodeOneData(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {
    var object = {}
    object['STATUS_CODE'] = 1
    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    return new Pagination<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }

  //status code 2 datatable api
  async statusCodeTwoData(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {
    var object = {}
    object['STATUS_CODE'] = 2
    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    return new Pagination<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }


  //funding Ageny status 0 datatable api
  async fundingAgencyZeroData(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {
    var object = {}
    object['FUNDING_AGENCY_STATUS'] = 0
    object['STATUS_CODE'] = 1

    let fetchData = await this.TRNPMSPROPOSALFUNDINGAGENCIESRepository.find()

    let [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposalAttachment.document', 'proposedBudget'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    if (fetchData.length != 0) {
      const res2 = data.filter((page1) => !fetchData.some(page2 => page1.TRAN_NO === page2.TRAN_NO))
      data = res2
      recordsTotal = data.length
      return new Pagination<TRNPMSPROPOSAL[]>({
        data,
        recordsTotal,
      });
    } else {
      return new Pagination<TRNPMSPROPOSAL[]>({
        data,
        recordsTotal,
      });
    }
  }

  //funding Ageny status 1 datatable api
  async fundingAgencyOneData(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {
    var object = {}
    object['FUNDING_AGENCY_STATUS'] = 1
    object['STATUS_CODE'] = 1
    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    return new Pagination<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }

  //funding Ageny status 2 datatable api
  async fundingAgencyTwoData(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {
    var object = {}
    object['FUNDING_AGENCY_STATUS'] = 2
    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    return new Pagination<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }

  async fundingAgencyTwoDataEMP(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {
    var object = {}
    object['FUNDING_AGENCY_STATUS'] = 2
    object['EMP_CODE'] = options.filterData

    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    return new Pagination<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }

  async checkChannelApprov() {
    var object = {}
    object['CHANNEL_APPROVAL_ALLOCATION'] = 1
    let fetchData = await this.proposalRepository.find({
      where: object,
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget'],
    })
    return fetchData
  }



  // Fetch data Department wise HOD_APPROVAL = 0 
  async loadPendingHodApprove(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {

    var object = {}
    object['STATUS_CODE'] = 1
    object['HOD_APPROVAL'] = 1
    object['DEPT_CODE'] = options.filterData;

    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    return new Pagination<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }

  //  Fetch data Funding Agency wise HOD_APPROVAL = 1 and CHANNEL_APPROVAL_ALLOCATION = 0
  async loadtabledataApprove(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {

    var object = {}
    object['STATUS_CODE'] = 0
    object['HOD_APPROVAL'] = 1
    object['CHANNEL_APPROVAL_ALLOCATION'] = 1
    object['DEPARTMENT_ALLOCATED_TABLE'] = options.filterData;

    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    return new Pagination<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }


  async getApprovedLastPriority(tranNo: number): Promise<any> {
    return await this.checkChannelRepository
      .createQueryBuilder('ccp')
      .select('ccp.APPROVED_LAST_PRIORITY', 'APPROVED_LAST_PRIORITY')
      .where('ccp.TRAN_NO = :tranNo', { tranNo })
      .getRawMany();

  }

  async syncSanctionBudgetOnApproval(tranNo: number, userName?: string) {
    try {
      const propData = await this.proposalRepository.findOne({
        where: { TRAN_NO: tranNo }
      });
      const proposedRows = await this.proBudegetRepository.find({
        where: { TRAN_NO: tranNo }
      });

      // 1. Ensure funding agency record exists with status 1
      let faRecord = await this.TRNPMSPROPOSALFUNDINGAGENCIESRepository.findOne({ where: { TRAN_NO: tranNo } });
      if (!faRecord) {
        let newFa = new TRNPMSPROPOSALFUNDINGAGENCIES();
        newFa['TRAN_NO'] = tranNo;
        newFa['TRAN_TYPE'] = 1;
        newFa['YEAR'] = 1;
        newFa['EMP_CODE'] = propData ? propData.EMP_CODE : null;
        newFa['FUNDING_AGENCY_CODE'] = propData ? propData.AGENCY_CODE : 1;
        newFa['OUTWARD_NUMBER'] = 0;
        newFa['DATE'] = new Date().toISOString().substring(0, 10);
        newFa['STATUS_CODE'] = 1;
        newFa['USER_NAME'] = userName || (propData ? propData.USER_NAME : '');
        const att = await this.proAttachmentRepository.findOne({ where: { TRAN_NO: tranNo } });
        if (att && att.ATTACH_PATH) {
          newFa['SANCTION_LETTER_ATTACHMENT'] = att.ATTACH_PATH;
        }
        await this.TRNPMSPROPOSALFUNDINGAGENCIESRepository.save(newFa);
      } else {
        await this.TRNPMSPROPOSALFUNDINGAGENCIESRepository.update({ TRAN_NO: tranNo }, { STATUS_CODE: 1 });
      }

      // 2. Ensure sanction budget rows exist
      const existingSanction = await this.sanctionBudgetRepository.find({
        where: { TRAN_NO: tranNo }
      });

      if ((!existingSanction || existingSanction.length === 0) && proposedRows && proposedRows.length > 0) {
        const yearTotals: { [year: number]: number } = {};

        for (const p of proposedRows) {
          const yrNum = p.PROJECT_YEAR ? Number(p.PROJECT_YEAR) : (p.YEAR ? Number(p.YEAR) : 1);
          const yrStr = String(yrNum);
          const costNum = Number(p.ITEM_COST || 0);
          yearTotals[yrNum] = (yearTotals[yrNum] || 0) + costNum;

          const sBudget = new TRNPMSPROPOSALPSANCTIONBUDGET();
          sBudget['TRAN_NO'] = tranNo;
          sBudget['PROJECT_YEAR'] = yrNum;
          sBudget['YEAR'] = yrStr;
          sBudget['ITEM_TYPE'] = p.ITEM_TYPE;
          sBudget['ITEM_HEAD_CODE'] = p.ITEM_HEAD_CODE;
          sBudget['ITEM_SUB_HEAD_CODE'] = p.ITEM_SUB_HEAD_CODE;
          sBudget['ITEM_QTY'] = p.ITEM_QTY;
          sBudget['ITEM_COST'] = p.ITEM_COST;
          sBudget['ITEM_SANC_COST'] = p.ITEM_COST;
          sBudget['PROPOSEDBUD'] = p.CODE;
          sBudget['HOD_APPROVAL'] = 1;
          sBudget['DEPARTMENT_APPROVAL'] = 1;
          sBudget['TABLE_APPROVAL'] = 1;
          sBudget['STATUS_CODE'] = 1;
          sBudget['USER_NAME'] = userName || (propData ? propData.USER_NAME : '');
          await this.sanctionBudgetRepository.save(sBudget);
        }

        for (const [yr, tot] of Object.entries(yearTotals)) {
          const sancAmount = new SANCTIONAMOUNT();
          sancAmount['TRAN_NO'] = tranNo;
          sancAmount['PROJECT_YEAR'] = Number(yr);
          sancAmount['YEAR'] = String(yr);
          sancAmount['FUNDING_AGENCY_CODE'] = propData ? propData.AGENCY_CODE : null;
          sancAmount['SCHEME_CODE'] = propData ? propData.SCHEME_CODE : null;
          sancAmount['DEPARTMENT_CODE'] = propData ? propData.DEPT_CODE : null;
          sancAmount['EMP_CODE'] = propData ? propData.EMP_CODE : null;
          sancAmount['SANCTION_YEAR_AMOUNT'] = String(tot);
          sancAmount['STATUS_CODE'] = 1;
          await this.SANCTIONAMOUNTRepository.save(sancAmount);
        }
      }
    } catch (err) {
      console.error('Error syncing sanction budget on approval:', err);
    }
  }
}
