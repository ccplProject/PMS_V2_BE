import { uniqueFileId } from '../../common/unique-file-id';
import { resolveDefaultBudgetHead } from '../../common/scheme-budget-head';
import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TRNPMSPROPOSAL } from 'src/entity/TRNPMSPROPOSAL.entity';
import { TRNPMSPROPOSALATTACH } from 'src/entity/TRNPMSPROPOSALATTACH.entity';
import { TRNPMSPROPOSALPROPOSEDBUDGET } from 'src/entity/TRNPMSPROPOSALPROPOSEDBUDGET.entity';
import { PaginationOptionsInterface } from 'src/pagination/pagination.option.interface';
import { In, MoreThan, Repository } from 'typeorm';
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
import { evaluateCompletionReadiness } from 'src/utility/completion-readiness.util';
import { loadRelationsOneByOne } from 'src/utility/relation-loader';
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

  private parseOptionalInt(val: any): number | null {
    if (val === undefined || val === null) return null;
    const trimmed = String(val).trim();
    if (trimmed === '') return null;
    const n = Number(trimmed);
    return Number.isFinite(n) ? n : null;
  }

  private async attachLastApprovedPriority(proposals: any[]) {
    if (!Array.isArray(proposals) || proposals.length === 0) return;
    const tranNos = proposals.map(p => Number(p?.TRAN_NO)).filter(n => Number.isFinite(n) && n > 0);
    if (!tranNos.length) return;
    const rows = await this.checkChannelRepository.find({
      where: { TRAN_NO: In(tranNos), TRAN_TYPE_CODE: 1 },
      order: { CODE: 'ASC' }
    });
    const priorityMap = new Map<number, number>();
    rows.forEach((r: any) => {
      const val = Number(r?.APPROVED_LAST_PRIORITY || 0);
      if (val >= 9 && val <= 13) {
        priorityMap.set(Number(r.TRAN_NO), val);
      }
    });
    proposals.forEach((p: any) => {
      const lastP = priorityMap.get(Number(p.TRAN_NO));
      if (lastP) {
        p['APPROVED_LAST_PRIORITY'] = lastP;
      }
    });
  }

  // Fetch data EMP_NO wise (Pending only by default, or all statuses when includeAll is true for dashboard tracking)
  async load1(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {
    const empCode = this.parseOptionalInt(options.filterData);
    if (empCode === null) {
      return new Pagination<TRNPMSPROPOSAL[]>({ data: [], recordsTotal: 0 });
    }

    var object = {}
    object['EMP_CODE'] = empCode;
    if (!options.includeAll) {
      object['STATUS_CODE'] = 0
    }

    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel', 'budgethead', 'budgetTran', 'paymentTran'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    await this.attachLastApprovedPriority(data);
    return new Pagination<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }

  // Fetch data Department wise HOD_APPROVAL = 0 
  async loadPendingHod(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {
    const deptCode = this.parseOptionalInt(options.filterData);
    if (deptCode === null) {
      return new Pagination<TRNPMSPROPOSAL[]>({ data: [], recordsTotal: 0 });
    }

    var object = {}
    object['STATUS_CODE'] = 0
    object['HOD_APPROVAL'] = 0
    object['DEPT_CODE'] = deptCode;

    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel', 'budgethead', 'budgetTran', 'paymentTran'],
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
    const deptCode = this.parseOptionalInt(options.filterData);
    if (deptCode === null) {
      return new Pagination<TRNPMSPROPOSAL[]>({ data: [], recordsTotal: 0 });
    }

    var object = {}
    object['DEPT_CODE'] = deptCode;
    object['HOD_APPROVAL'] = 1
    // Include both in-process (0) and finally sanctioned/approved (1) department proposals approved by HOD.
    object['STATUS_CODE'] = In([0, 1])
    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel', 'budgethead', 'budgetTran', 'paymentTran'],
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

  // Fetch proposals pending at Clerk table (new HOD-approved OR returned by Superintendent)
  async loadtabledata(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {
    const tableCode = this.parseOptionalInt(options.filterData);
    if (tableCode === null) {
      return new Pagination<TRNPMSPROPOSAL[]>({ data: [], recordsTotal: 0 });
    }

    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel'],
      take: options.limit,
      skip: options.page,
      where: [
        {
          STATUS_CODE: 0,
          HOD_APPROVAL: 1,
          CHANNEL_APPROVAL_ALLOCATION: 0,
          DEPARTMENT_ALLOCATED_TABLE: tableCode,
        },
        {
          STATUS_CODE: 2,
          HOD_APPROVAL: 1,
          CHANNEL_APPROVAL_ALLOCATION: 2,
          DEPARTMENT_ALLOCATED_TABLE: tableCode,
        }
      ],
      order: { TRAN_NO: 'DESC' }
    });
    return new Pagination<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }

  //  Fetch data Funding Agency wise HOD_APPROVAL = 1 and CHANNEL_APPROVAL_ALLOCATION = 0
  async loadtableApproveReject(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {
    const tableCode = this.parseOptionalInt(options.filterData);
    if (tableCode === null) {
      return new Pagination<TRNPMSPROPOSAL[]>({ data: [], recordsTotal: 0 });
    }

    var object = {}
    object['DEPARTMENT_ALLOCATED_TABLE'] = tableCode;
    object['STATUS_CODE'] = 0
    object['CHANNEL_APPROVAL_ALLOCATION'] = 1

    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel', 'budgethead', 'budgetTran', 'paymentTran'],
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
    const tranNo = this.parseOptionalInt(TRAN_NO?.TRAN_NO ?? TRAN_NO);
    if (tranNo === null) {
      return null;
    }
    // NEW: the ~30 relations were joined in ONE query; the rows multiply and a busy project made the server run out of memory
    // (JavaScript heap out of memory). The same data is read relation by relation (same object shape).
    let newdata = await this.proposalRepository.findOne({ where: { TRAN_NO: tranNo }, relations: ['tranType', 'department', 'scheme', 'funAjency'] })
    if (newdata) { await loadRelationsOneByOne(this.proposalRepository, [newdata], ['budgethead', 'proposalAttachment', 'proposalAttachment.document', 'proposedBudget', 'fundingAgency', 'fundingAgencyAttach', 'fundingAgencyAttach.fundingAgencyAttachDoc', 'itemTran', 'itemTran.ItemPermission', 'fellowTran', 'fellowTran.fellowI', 'SanctionBudgetTran', 'SanctionBudgetTran.SanctionBudgetItem', 'SanctionBudgetTran.SanctionBudgetItemSubHead', 'travelNameTran', 'travelNameTran.travelName', 'estTravelTranNo', 'estTravelAttach', 'tableattach', 'tableattach.tableAttachDoc', 'sancamount', 'paymentTran', 'yearReportTran', 'yearReportAttachTran', 'finalReportTran', 'finalReportAttachTran']) };

    // console.log(newdata)
    return newdata
    // relations: [],


  }

  async editCheck(TRAN_NO): Promise<TRNPMSPROPOSAL> {
    const tranNo = this.parseOptionalInt(TRAN_NO?.TRAN_NO ?? TRAN_NO);
    if (tranNo === null) {
      return null;
    }
    let newdata = await this.proposalRepository.findOne({ where: { TRAN_NO: tranNo }, relations: ['travelNameTran'] });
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

    const add = await this.proposalRepository.update(data.TRAN_NO, proposalData);

    for (const element of (data.Document || [])) {

      for (const [key, value] of Object.entries(element)) {

        let matches = value.toString().match(/^data:(.+);base64,(.+)$/);
        let response: any = {};

        if (!matches || matches.length !== 3) {
          continue;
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
        const file_name = uniqueFileId();
        const file_path: string = `upload/${data.TRAN_NO}/${file_name}_tableLetter.${mimeType[1]}`;

        await fs.promises.writeFile(file_path, response.data);

        let document = new TRNPMSPROPOSALTABLEATTACH()

        document['TRAN_NO'] = data.TRAN_NO
        document['DOC_CODE'] = Number(key)
        document['ATTACH_PATH'] = file_path
        document['STATUS_CODE'] = 0
        document['USER_NAME'] = data.USER_NAME

        await this.TRNPMSPROPOSALTABLEATTACHRepository.insert(document);
      }
    }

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
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel', 'budgethead', 'budgetTran', 'paymentTran'],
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
    const deptCode = this.parseOptionalInt(options.DeptCode);
    if (deptCode !== null) {
      object['DEPT_CODE'] = deptCode;
    }


    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel', 'budgethead', 'budgetTran', 'paymentTran'],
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
    const deptCode = this.parseOptionalInt(options.DeptCode);
    if (deptCode !== null) {
      object['DEPT_CODE'] = deptCode;
    }
    const tableCode = this.parseOptionalInt(options.TableCode);
    if (tableCode !== null) {
      object['DEPARTMENT_ALLOCATED_TABLE'] = tableCode;
    }
    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel', 'budgethead', 'budgetTran', 'paymentTran'],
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
    const qb = this.proChannelApproRepository.createQueryBuilder('ch')
      .leftJoinAndSelect('ch.channel', 'channel')
      .leftJoinAndSelect('channel.tranType', 'tranType')
      .leftJoinAndSelect('channel.department', 'department')
      .leftJoinAndSelect('channel.scheme', 'scheme')
      .leftJoinAndSelect('channel.funAjency', 'funAjency')
      .leftJoinAndSelect('channel.proposedBudget', 'proposedBudget')
      .where('ch.STATUS_CODE = :chStatus', { chStatus: 2 })
      .andWhere('channel.STATUS_CODE = :propStatus', { propStatus: 2 })
      .andWhere(qb2 => {
        const sub = qb2.subQuery()
          .select('MAX(c2.CODE)')
          .from(TRNPMSPROPOSALCHANNEL, 'c2')
          .where('c2.TRAN_NO = ch.TRAN_NO')
          .andWhere('c2.STATUS_CODE = 2')
          .getQuery();
        return `ch.CODE = ${sub}`;
      });

    const tableCode = this.parseOptionalInt(options.TableCode);
    if (tableCode !== null) {
      qb.andWhere('channel.DEPARTMENT_ALLOCATED_TABLE = :tableCode', {
        tableCode,
      });
    }

    const [data, recordsTotal] = await qb
      .orderBy('ch.TRAN_NO', 'DESC')
      .take(options.limit)
      .skip(options.page)
      .getManyAndCount();

    return new Pagination1<TRNPMSPROPOSALCHANNEL[]>({
      data,
      recordsTotal,
    });
  }

  async loadRejectForhod(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {
    const empCode = this.parseOptionalInt(options.filterData);
    if (empCode === null) {
      return new Pagination<TRNPMSPROPOSAL[]>({ data: [], recordsTotal: 0 });
    }

    var object = {}

    object['EMP_CODE'] = empCode;
    object['HOD_APPROVAL'] = 2


    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel', 'budgethead', 'budgetTran', 'paymentTran'],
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
    const empCode = this.parseOptionalInt(options.filterData);
    if (empCode === null) {
      return new Pagination<TRNPMSPROPOSAL[]>({ data: [], recordsTotal: 0 });
    }

    var object = {}

    object['EMP_CODE'] = empCode;
    object['CHANNEL_APPROVAL_ALLOCATION'] = 2


    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel', 'budgethead', 'budgetTran', 'paymentTran'],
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
    const empCode = this.parseOptionalInt(options.filterData);
    if (empCode === null) {
      return new Pagination1<TRNPMSPROPOSALCHANNEL[]>({ data: [], recordsTotal: 0 });
    }
    const [data, recordsTotal] = await this.proChannelApproRepository.createQueryBuilder('ch')
      .leftJoinAndSelect('ch.channel', 'channel')
      .leftJoinAndSelect('channel.tranType', 'tranType')
      .leftJoinAndSelect('channel.department', 'department')
      .leftJoinAndSelect('channel.scheme', 'scheme')
      .leftJoinAndSelect('channel.funAjency', 'funAjency')
      .leftJoinAndSelect('channel.proposedBudget', 'proposedBudget')
      .where('ch.STATUS_CODE = :status', { status: 2 })
      .andWhere('channel.EMP_CODE = :empCode', { empCode })
      .orderBy('ch.TRAN_NO', 'DESC')
      .take(options.limit)
      .skip(options.page)
      .getManyAndCount();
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
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel', 'budgethead', 'budgetTran', 'paymentTran'],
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
    const empCode = this.parseOptionalInt(options.filterData);
    if (empCode === null) {
      return new Pagination<TRNPMSPROPOSAL[]>({ data: [], recordsTotal: 0 });
    }
    var object = {};
    object['STATUS_CODE'] = 1
    object['EMP_CODE'] = empCode
    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel', 'budgethead', 'budgetTran', 'paymentTran'],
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
    const empCode = this.parseOptionalInt(options.filterData);
    if (empCode === null) {
      return new Pagination<TRNPMSPROPOSAL[]>({ data: [], recordsTotal: 0 });
    }
    var object = {};
    object['STATUS_CODE'] = 1
    object['EMP_CODE'] = empCode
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
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel', 'budgethead', 'budgetTran', 'paymentTran'],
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
    const empCode = this.parseOptionalInt(options.filterData);
    if (empCode === null) {
      return new Pagination<TRNPMSPROPOSAL[]>({ data: [], recordsTotal: 0 });
    }
    var object = {}
    object['CHANNEL_APPROVAL_ALLOCATION'] = 1
    object['STATUS_CODE'] = 0
    object['EMP_CODE'] = empCode
    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel', 'budgethead', 'budgetTran', 'paymentTran'],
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
    let data = this.proChannelApproRepository.find({
      where: TRAN_NO,
      order: { CODE: 'ASC' }
    });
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
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel', 'budgethead', 'budgetTran', 'paymentTran'],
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
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel', 'budgethead', 'budgetTran', 'paymentTran'],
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
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel', 'budgethead', 'budgetTran', 'paymentTran'],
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
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel', 'budgethead', 'budgetTran', 'paymentTran'],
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
    const empCode = this.parseOptionalInt(options.filterData);
    if (empCode === null) {
      return new Pagination<TRNPMSPROPOSAL[]>({ data: [], recordsTotal: 0 });
    }
    var object = {}
    object['FUNDING_AGENCY_STATUS'] = 2
    object['EMP_CODE'] = empCode

    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel', 'budgethead', 'budgetTran', 'paymentTran'],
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
    const deptCode = this.parseOptionalInt(options.filterData);
    if (deptCode === null) {
      return new Pagination<TRNPMSPROPOSAL[]>({ data: [], recordsTotal: 0 });
    }

    var object = {}
    object['STATUS_CODE'] = 1
    object['HOD_APPROVAL'] = 1
    object['DEPT_CODE'] = deptCode;

    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel', 'budgethead', 'budgetTran', 'paymentTran'],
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
    const tableCode = this.parseOptionalInt(options.filterData);
    if (tableCode !== null) {
      object['DEPARTMENT_ALLOCATED_TABLE'] = tableCode;
    }

    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'channel', 'budgethead', 'budgetTran', 'paymentTran'],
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
          sBudget['ITEM_SANC_COST_TOTAL'] = String(costNum);
          // default from the admin scheme configuration (falls back to A.2.P.51 / B.2.P.106)
          sBudget['BUDGET_HEAD'] = await resolveDefaultBudgetHead(this.proposalRepository.manager, propData?.SCHEME_CODE, p.ITEM_TYPE);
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

  private numVal(v: any): number {
    const x = Number(String(v ?? '0').replace(/,/g, ''));
    return isFinite(x) ? x : 0;
  }

  private classifyProposalStatus(p: any): 'COMPLETED' | 'REJECTED' | 'ONGOING' | 'PENDING' {
    if (p.PROJECT_COMPLETION_STATUS == 1 || (Array.isArray(p.finalReportTran) && p.finalReportTran.length > 0)) {
      return 'COMPLETED';
    }
    if (
      p.STATUS_CODE == 2 ||
      p.HOD_APPROVAL == 2 ||
      p.CHANNEL_APPROVAL_ALLOCATION == 2 ||
      p.FUNDING_AGENCY_STATUS == 2
    ) {
      return 'REJECTED';
    }
    if (p.STATUS_CODE == 1) {
      return 'ONGOING';
    }
    return 'PENDING';
  }

  /**
   * Returns a directory of all Principal Investigators / Researchers with proposal status counts.
   */
  async getPiDirectory() {
    const proposals = await this.proposalRepository.find({
      relations: ['department', 'emp', 'finalReportTran'],
      order: { TRAN_NO: 'DESC' }
    });

    const piMap = new Map<string, any>();
    for (const p of proposals) {
      const empObj: any = Array.isArray(p.emp) ? p.emp[0] : p.emp;
      const deptObj: any = Array.isArray(p.department) ? p.department[0] : p.department;
      const name = String(p.SHORT_NAME || empObj?.NAME || 'Unknown PI').trim();
      const key = p.EMP_CODE ? `EMP_${p.EMP_CODE}` : `NAME_${name.toUpperCase()}`;

      if (!piMap.has(key)) {
        piMap.set(key, {
          EMP_CODE: p.EMP_CODE,
          NAME: name,
          DEPARTMENT: deptObj?.NAME || '-',
          EMAIL: empObj?.EMAIL || '',
          CONTACT: empObj?.CONTACT || '',
          totalProposals: 0,
          ongoingCount: 0,
          completedCount: 0,
          rejectedCount: 0,
          pendingCount: 0
        });
      }

      const entry = piMap.get(key);
      entry.totalProposals += 1;
      const cat = this.classifyProposalStatus(p);
      if (cat === 'COMPLETED') entry.completedCount += 1;
      else if (cat === 'REJECTED') entry.rejectedCount += 1;
      else if (cat === 'ONGOING') entry.ongoingCount += 1;
      else entry.pendingCount += 1;
    }

    return Array.from(piMap.values()).sort((a, b) => a.NAME.localeCompare(b.NAME));
  }

  /**
   * Returns complete proposal history (past + ongoing + pending + rejected) and past sanctions for a PI.
   */
  async getPiAllHistory(empCode?: number, empName?: string) {
    const allRelations = [
      'tranType',
      'department',
      'scheme',
      'funAjency',
      'emp',
      'proposalAttachment',
      'proposedBudget',
      'SanctionBudgetTran',
      'SanctionBudgetTran.SanctionBudgetItem',
      'SanctionBudgetTran.SanctionBudgetItemSubHead',
      'sancamount',
      'fundingAgency',
      'channel',
      'paymentTran',
      'budgethead',
      'budgetTran',
      'estTravelTranNo',
      'ItemPurTranNo',
      'finalReportTran'
    ];

    let proposals: TRNPMSPROPOSAL[] = [];
    const parsedCode = Number(empCode);
    if (parsedCode && isFinite(parsedCode) && parsedCode > 0) {
      proposals = await this.proposalRepository.find({
        relations: allRelations,
        where: { EMP_CODE: parsedCode },
        order: { TRAN_NO: 'DESC' }
      });
    } else if (empName && empName.trim()) {
      const targetName = empName.trim().toLowerCase();
      const all = await this.proposalRepository.find({
        relations: allRelations,
        order: { TRAN_NO: 'DESC' }
      });
      proposals = all.filter((p: any) => {
        const empObj: any = Array.isArray(p.emp) ? p.emp[0] : p.emp;
        const pName = String(p.SHORT_NAME || empObj?.NAME || '').trim().toLowerCase();
        return pName === targetName || pName.includes(targetName);
      });
    }

    const firstProp: any = proposals[0];
    const firstEmp: any = firstProp ? (Array.isArray(firstProp.emp) ? firstProp.emp[0] : firstProp.emp) : null;
    const firstDept: any = firstProp ? (Array.isArray(firstProp.department) ? firstProp.department[0] : firstProp.department) : null;

    const piProfile = {
      EMP_CODE: parsedCode || (firstProp ? firstProp.EMP_CODE : null),
      NAME: (firstProp ? String(firstProp.SHORT_NAME || firstEmp?.NAME || '').trim() : '') || (empName || '-'),
      DEPARTMENT: firstDept?.NAME || '-',
      EMAIL: firstEmp?.EMAIL || '',
      CONTACT: firstEmp?.CONTACT || ''
    };

    const summary = {
      totalProposals: proposals.length,
      ongoingCount: 0,
      completedCount: 0,
      rejectedCount: 0,
      pendingCount: 0,
      totalProposedAmt: 0,
      totalSanctionedAmt: 0,
      totalReceivedAmt: 0,
      totalSpentAmt: 0,
      totalBalanceAmt: 0,
      totalSanctionOrders: 0
    };

    const pastSanctions: any[] = [];

    const enrichedProposals = proposals.map((p: any) => {
      const statusCategory = this.classifyProposalStatus(p);
      if (statusCategory === 'COMPLETED') summary.completedCount += 1;
      else if (statusCategory === 'REJECTED') summary.rejectedCount += 1;
      else if (statusCategory === 'ONGOING') summary.ongoingCount += 1;
      else summary.pendingCount += 1;

      const deptObj: any = Array.isArray(p.department) ? p.department[0] : p.department;
      const schemeObj: any = Array.isArray(p.scheme) ? p.scheme[0] : p.scheme;
      const agencyObj: any = Array.isArray(p.funAjency) ? p.funAjency[0] : p.funAjency;
      const tranTypeObj: any = Array.isArray(p.tranType) ? p.tranType[0] : p.tranType;

      const proposedFromItems = (p.proposedBudget || []).reduce((s: number, b: any) => s + this.numVal(b.ITEM_COST), 0);
      const proposedAmt = this.numVal(p.TRAN_AMOUNT) || proposedFromItems;

      const sancBudgetRows = p.SanctionBudgetTran || [];
      const sancFromBudget = sancBudgetRows.reduce(
        (s: number, b: any) => s + this.numVal(b.ITEM_SANC_COST || b.ITEM_COST),
        0
      );

      const sancAmtRows = p.sancamount || [];
      const sancFromAmtTable = sancAmtRows.reduce(
        (s: number, r: any) => s + this.numVal(r.SANCTION_YEAR_AMOUNT),
        0
      );
      const maxTotalSancCol = sancAmtRows.reduce(
        (m: number, r: any) => Math.max(m, this.numVal(r.TOTAL_SANCTION_AMT)),
        0
      );

      const sanctionedAmt =
        sancFromBudget ||
        sancFromAmtTable ||
        maxTotalSancCol ||
        (statusCategory === 'ONGOING' || statusCategory === 'COMPLETED' ? proposedAmt : 0);

      const receivedAmt = (p.paymentTran || []).reduce(
        (s: number, pay: any) => s + this.numVal(pay.DEPOSIT_AMOUNT),
        0
      );

      const travelSpent = (p.estTravelTranNo || []).reduce(
        (s: number, t: any) => s + this.numVal(t.ACTUAL_EXPENDITURE),
        0
      );
      const purchaseSpent = (p.ItemPurTranNo || []).reduce(
        (s: number, it: any) => s + this.numVal(it.ITEM_COST),
        0
      );
      const spentAmt = travelSpent + purchaseSpent;
      const balanceAmt = Math.max(0, sanctionedAmt - spentAmt);

      summary.totalProposedAmt += proposedAmt;
      summary.totalSanctionedAmt += sanctionedAmt;
      summary.totalReceivedAmt += receivedAmt;
      summary.totalSpentAmt += spentAmt;
      summary.totalBalanceAmt += balanceAmt;

      const faList = p.fundingAgency || [];
      const primaryFa = faList[0] || null;
      const sanctionLetter =
        primaryFa?.SANCTION_LETTER_ATTACHMENT ||
        (p.proposalAttachment && p.proposalAttachment[0] ? p.proposalAttachment[0].ATTACH_PATH : null);

      const channelHistory = [...(p.channel || [])].sort((a: any, b: any) => {
        const pa = Number(a.Priority || 0);
        const pb = Number(b.Priority || 0);
        return pa !== pb ? pa - pb : Number(a.CODE || 0) - Number(b.CODE || 0);
      });

      // Build Past Sanctions records for this proposal
      const makeSanctionRec = (yearLabel: string, projectYear: number, yrAmt: number) => ({
        TRAN_NO: p.TRAN_NO,
        PROJECT_NAME: p.PROJECT_NAME,
        SCHEME: schemeObj?.NAME || '-',
        FUNDING_AGENCY: agencyObj?.NAME || '-',
        YEAR: yearLabel,
        PROJECT_YEAR: projectYear,
        SANCTION_DATE: p.SANCTION_DATE || primaryFa?.DATE || p.PROJECT_SANDATE || p.SYSADD_DATETIME,
        OUTWARD_NUMBER: primaryFa?.OUTWARD_NUMBER || null,
        SANCTION_AMOUNT: yrAmt,
        TOTAL_PROJECT_SANCTION: sanctionedAmt,
        RECEIVED_AMOUNT: receivedAmt,
        SPENT_AMOUNT: spentAmt,
        STATUS_CATEGORY: statusCategory,
        SANCTION_LETTER: sanctionLetter
      });

      const proposalSanctions: any[] = [];
      if (sancAmtRows.length > 0) {
        sancAmtRows.forEach((sa: any) => {
          const rec = makeSanctionRec(
            sa.YEAR || `Year ${sa.PROJECT_YEAR || 1}`,
            sa.PROJECT_YEAR || 1,
            this.numVal(sa.SANCTION_YEAR_AMOUNT || sa.TOTAL_SANCTION_AMT)
          );
          proposalSanctions.push(rec);
          pastSanctions.push(rec);
        });
      } else if (sancBudgetRows.length > 0) {
        const byYear = new Map<string, number>();
        sancBudgetRows.forEach((b: any) => {
          const yr = String(b.YEAR || b.PROJECT_YEAR || 'Year 1');
          byYear.set(yr, (byYear.get(yr) || 0) + this.numVal(b.ITEM_SANC_COST || b.ITEM_COST));
        });
        byYear.forEach((yrAmt, yr) => {
          const rec = makeSanctionRec(yr, Number(yr) || 1, yrAmt);
          proposalSanctions.push(rec);
          pastSanctions.push(rec);
        });
      } else if (statusCategory === 'ONGOING' || statusCategory === 'COMPLETED') {
        const rec = makeSanctionRec(
          p.PROJECT_YEAR ? `Year ${p.PROJECT_YEAR}` : 'Sanctioned',
          p.PROJECT_YEAR || 1,
          sanctionedAmt
        );
        proposalSanctions.push(rec);
        pastSanctions.push(rec);
      }

      return {
        TRAN_NO: p.TRAN_NO,
        PROJECT_NAME: p.PROJECT_NAME,
        SHORT_NAME: p.SHORT_NAME,
        EMP_CODE: p.EMP_CODE,
        TRAN_TYPE_NAME: tranTypeObj?.NAME || 'Research Project',
        department: deptObj || null,
        DEPARTMENT: deptObj?.NAME || '-',
        SCHEME: schemeObj?.NAME || '-',
        AGENCY: agencyObj?.NAME || '-',
        PROJECT_PERIOD: p.PROJECT_PERIOD,
        PROJECT_START_DATE: p.PROJECT_START_DATE,
        PROJECT_END_DATE: p.PROJECT_END_DATE,
        SANCTION_DATE: p.SANCTION_DATE || primaryFa?.DATE || p.PROJECT_SANDATE,
        SYSADD_DATETIME: p.SYSADD_DATETIME,
        STATUS_CODE: p.STATUS_CODE,
        HOD_APPROVAL: p.HOD_APPROVAL,
        HOD_COMMENT: p.HOD_COMMENT,
        HOD_APPROVAL_DATE: p.HOD_APPROVAL_DATE,
        CHANNEL_APPROVAL_ALLOCATION: p.CHANNEL_APPROVAL_ALLOCATION,
        FUNDING_AGENCY_STATUS: p.FUNDING_AGENCY_STATUS,
        PROJECT_COMPLETION_STATUS: p.PROJECT_COMPLETION_STATUS,
        DEPARTMENT_ALLOCATED_TABLE: p.DEPARTMENT_ALLOCATED_TABLE,
        STATUS_CATEGORY: statusCategory,
        PROPOSED_AMOUNT: proposedAmt,
        SANCTIONED_AMOUNT: sanctionedAmt,
        RECEIVED_AMOUNT: receivedAmt,
        SPENT_AMOUNT: spentAmt,
        TRAVEL_SPENT: travelSpent,
        PURCHASE_SPENT: purchaseSpent,
        BALANCE_AMOUNT: balanceAmt,
        SANCTION_LETTER: sanctionLetter,
        OUTWARD_NUMBER: primaryFa?.OUTWARD_NUMBER || null,
        proposedBudget: p.proposedBudget || [],
        SanctionBudgetTran: sancBudgetRows,
        channel: channelHistory,
        paymentTran: p.paymentTran || [],
        budgethead: p.budgethead || [],
        budgetTran: p.budgetTran || [],
        proposalAttachment: p.proposalAttachment || [],
        finalReportTran: p.finalReportTran || [],
        pastSanctions: proposalSanctions
      };
    });

    summary.totalSanctionOrders = pastSanctions.length;
    await this.attachLastApprovedPriority(enrichedProposals);

    return {
      piProfile,
      summary,
      proposals: enrichedProposals,
      pastSanctions
    };
  }

  private async attachLifecycleExtras(proposals: any[]) {
    if (!Array.isArray(proposals) || proposals.length === 0) return;
    const tranNos = proposals.map(p => Number(p?.TRAN_NO)).filter(n => Number.isFinite(n) && n > 0);
    if (!tranNos.length) return;

    const mgr = this.proposalRepository.manager;
    const [secondFundRows, ucLetterRows, expLetterRows] = await Promise.all([
      mgr.getRepository('TRNPMSPROPOSALFUNDINGAGENCIESSECOND')
        .find({ where: { TRAN_NO: In(tranNos) } as any })
        .catch(() => [] as any[]),
      mgr.getRepository('LETTERIDWISE')
        .find({ where: { tran_no: In(tranNos) } as any })
        .catch(() => [] as any[]),
      mgr.getRepository('LETTERIDWISEEXPENDITURE')
        .find({ where: { tran_no: In(tranNos) } as any })
        .catch(() => [] as any[]),
    ]);

    // channel approval history of Travel / Item Purchase permissions (for the step-wise status on the progress page)
    const [itemChannelRows, travelChannelRows] = await Promise.all([
      mgr.query('select "TRAN_NO","ITEM_PURCHASE_PERMISSION_ID","Priority","EMP_ROLE_NAME","EMP_NAME","STATUS_CODE","CHANN_COMMENT","DATE","CODE" from trnitempurchasepermissionchannel where "TRAN_NO" = ANY($1)', [tranNos]).catch(() => [] as any[]),
      mgr.query('select "TRAN_NO","TRAVEL_PERMISSION_ID","Priority","EMP_ROLE_NAME","EMP_NAME","STATUS_CODE","CHANN_COMMENT","DATE","CODE" from trntravelpermissionchannel where "TRAN_NO" = ANY($1)', [tranNos]).catch(() => [] as any[]),
    ]);

    const secondMap = new Map<number, any>();
    (secondFundRows || []).forEach((r: any) => secondMap.set(Number(r.TRAN_NO), r));
    const ucMap = new Set<number>((ucLetterRows || []).map((r: any) => Number(r.tran_no)));
    const expMap = new Set<number>((expLetterRows || []).map((r: any) => Number(r.tran_no)));

    await Promise.all(proposals.map(async (p: any) => {
      const tNo = Number(p.TRAN_NO);
      p['readiness'] = evaluateCompletionReadiness(p);
      p['secondYearFunding'] = secondMap.get(tNo) || null;
      p['itemChannelTran'] = (itemChannelRows || []).filter((r: any) => Number(r.TRAN_NO) === tNo);
      p['travelChannelTran'] = (travelChannelRows || []).filter((r: any) => Number(r.TRAN_NO) === tNo);

      let firstUcPdf: string | null = null;
      let firstExpPdf: string | null = null;
      let secondUcPdf: string | null = null;
      let secondExpPdf: string | null = null;
      try {
        const dir = `upload/${tNo}`;
        if (fs.existsSync(dir)) {
          // NEW: file names start with dd-mm-yyyy, so a name sort put an OLD UC (23-11-2026) after a new one (02-12-2026) and the old
          // PDF was shown. Oldest -> newest by modified time, so the latest generated UC / statement wins (as intended).
          const names = await fs.promises.readdir(dir);
          const withTime = await Promise.all(names.map(async n => ({ n, t: (await fs.promises.stat(`${dir}/${n}`).catch(() => null))?.mtimeMs || 0 })));
          const files = withTime.sort((x, y) => x.t - y.t || (x.n < y.n ? -1 : 1)).map(x => x.n);
          for (const f of files) {
            if (f.endsWith('_first_generatedfile.pdf')) firstUcPdf = `${dir}/${f}`;
            else if (f.endsWith('_first_generatedStatementExpenfile.pdf')) firstExpPdf = `${dir}/${f}`;
            else if (f.endsWith('_second_generatedfile.pdf')) secondUcPdf = `${dir}/${f}`;
            else if (f.endsWith('_second_generatedStatementExpenfile.pdf')) secondExpPdf = `${dir}/${f}`;
          }
        }
      } catch {
        // Ignore missing or unreadable upload folder for a single proposal
      }

      p['ucSummary'] = {
        hasUcContent: ucMap.has(tNo),
        hasExpContent: expMap.has(tNo),
        firstUcPdf,
        firstExpPdf,
        secondUcPdf,
        secondExpPdf,
      };
    }));
  }

  /**
   * Returns proposals with full 16-step lifecycle data: approval channel, priority,
   * CashBook heads/bank, Cash installments, permissions, bills, reports, UC/Statement, and completion readiness.
   */
  async getProgressList(body: { roleCode?: number; empCode?: number; deptCode?: number }) {
    const roleCode = this.parseOptionalInt(body?.roleCode);
    const empCode = this.parseOptionalInt(body?.empCode);
    const deptCode = this.parseOptionalInt(body?.deptCode);

    const where: any = {};
    if (roleCode === 4) {
      if (empCode === null) return { data: [], recordsTotal: 0 };
      where['EMP_CODE'] = empCode;
    } else if (roleCode === 7) {
      if (deptCode === null) return { data: [], recordsTotal: 0 };
      where['DEPT_CODE'] = deptCode;
    } else if (roleCode === 6) {
      if (empCode === null) return { data: [], recordsTotal: 0 };
      where['DEPARTMENT_ALLOCATED_TABLE'] = empCode;
    }

    // NEW: the old single find() joined ~20 one-to-many relations at once. The rows multiply (channel x travel x item x bills x ...), so a PI with
    // a few busy projects made the server run out of memory (JavaScript heap out of memory) and crash. The same data is now read one relation at a time.
    const data: any[] = await this.proposalRepository.find({
      relations: ['tranType', 'department', 'scheme', 'funAjency'],
      where,
      order: { TRAN_NO: 'DESC' }
    });
    if (data.length) {
      const ids = data.map((p: any) => p.TRAN_NO);
      for (const rel of ['proposalAttachment', 'proposedBudget', 'channel', 'budgethead', 'budgetTran', 'paymentTran', 'fundingAgency', 'sancamount', 'SanctionBudgetTran', 'travelNameTran', 'itemTran', 'estTravelTranNo', 'ItemPurTranNo', 'sixMonthTran', 'midTermTran', 'yearReportTran', 'yearReportAttachTran', 'finalReportTran', 'finalReportAttachTran']) {
        const rows: any[] = await this.proposalRepository.find({ where: { TRAN_NO: In(ids) } as any, relations: [rel] });
        const byTran = new Map<number, any>(rows.map((r: any) => [Number(r.TRAN_NO), r[rel]]));
        data.forEach((p: any) => { p[rel] = byTran.has(Number(p.TRAN_NO)) ? byTran.get(Number(p.TRAN_NO)) : []; });
      }
    }
    await this.attachLastApprovedPriority(data);
    await this.attachLifecycleExtras(data);
    return { data, recordsTotal: data.length };
  }
}
