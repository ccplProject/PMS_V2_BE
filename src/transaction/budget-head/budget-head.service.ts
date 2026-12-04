import { uniqueFileId } from '../../common/unique-file-id';
import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { SANCTIONAMOUNT } from 'src/entity/SANCTIONAMOUNT.entity';
import { TRNPMSBUDGETTABLEATTACH } from 'src/entity/TRNPMSBUDGETTABLEATTACH.entity';
import { TRNPMSPROPOSAL } from 'src/entity/TRNPMSPROPOSAL.entity';
import { TRNPMSPROPOSALBUDGETHEAD } from 'src/entity/TRNPMSPROPOSALBUDGETHEAD.entity';
import { TRNPMSPROPOSALPROPOSEDBUDGET } from 'src/entity/TRNPMSPROPOSALPROPOSEDBUDGET.entity';
import { PaginationOptionsInterface } from 'src/pagination/pagination.option.interface';
import { Repository } from 'typeorm';
import { TRNPMSPROPOSALBUDGETHEADI } from '../../entity/TRNPMSPROPOSALBUDGETHEADI.entity'
import { TRNPMSPROPOSALPSANCTIONBUDGET } from '../../entity/TRNPMSPROPOSALPSANCTIONBUDGET.entity'
import { Pagination } from './budget-head-pagination/pagination';
import { Pagination1 } from './budget-headi-pagination/pagination';
import { Pagination2 } from './proposal-pagination/pagination';
import * as fs from 'fs';
import { TRNPMSPROPOSALFUNDINGAGENCIES } from 'src/entity/TRNPMSPROPOSALFUNDINGAGENCIES.entity';
import { TRNPMSPROPOSALFUNDINGAGENCIESSECOND } from 'src/entity/TRNPMSPROPOSALFUNDINGAGENCIESSECOND.entity'
import { MailService } from 'src/mail/mail.service';
import { MSTEMPROLEDEFINE } from 'src/entity/MSTEMPROLEDEFINE.entity';
import { SCHEMEBUDGETHEAD } from 'src/entity/SCHEMEBUDGETHEAD.entity';
import { normalizeItemType as normType, resolveDefaultBudgetHead } from 'src/common/scheme-budget-head';

var path = require('path');
const ejs = require('ejs');
@Injectable()
export class BudgetHeadService {
  constructor(
    private readonly _MailService: MailService,
    @InjectRepository(TRNPMSPROPOSAL) private readonly proposalRepository: Repository<TRNPMSPROPOSAL>,
    @InjectRepository(TRNPMSPROPOSALBUDGETHEADI) private readonly budgetRepository: Repository<TRNPMSPROPOSALBUDGETHEADI>,
    @InjectRepository(TRNPMSPROPOSALPSANCTIONBUDGET) private readonly sanctionBudgetRepository: Repository<TRNPMSPROPOSALPSANCTIONBUDGET>,
    @InjectRepository(TRNPMSPROPOSALBUDGETHEAD) private readonly bugetheadRepository: Repository<TRNPMSPROPOSALBUDGETHEAD>,
    @InjectRepository(TRNPMSPROPOSALPROPOSEDBUDGET) private readonly TRNPMSPROPOSALPROPOSEDBUDGETRepository: Repository<TRNPMSPROPOSALPROPOSEDBUDGET>,
    @InjectRepository(SANCTIONAMOUNT) private readonly SANCTIONAMOUNTRepository: Repository<SANCTIONAMOUNT>,
    @InjectRepository(TRNPMSBUDGETTABLEATTACH) private readonly TRNPMSBUDGETTABLEATTACHRepository: Repository<TRNPMSBUDGETTABLEATTACH>,
    @InjectRepository(TRNPMSPROPOSALFUNDINGAGENCIES) private readonly fundingAgencyRepository: Repository<TRNPMSPROPOSALFUNDINGAGENCIES>,
    @InjectRepository(TRNPMSPROPOSALFUNDINGAGENCIESSECOND) private readonly fundingAgencySecondRepository: Repository<TRNPMSPROPOSALFUNDINGAGENCIESSECOND>,

    @InjectRepository(MSTEMPROLEDEFINE) private readonly MSTEMPROLEDEFINERepository: Repository<MSTEMPROLEDEFINE>,
    @InjectRepository(SCHEMEBUDGETHEAD) private readonly schemeBudgetHeadRepository: Repository<SCHEMEBUDGETHEAD>,

  ) { }

  // ---- Admin configuration: scheme -> default budget head (Recurring / Non Recurring) ----
  async getSchemeBudgetHeads() {
    return await this.schemeBudgetHeadRepository.find({ order: { SCHEME_CODE: 'ASC', ITEM_TYPE: 'ASC' } });
  }

  async saveSchemeBudgetHead(data: any) {
    const scheme = Number(data?.SCHEME_CODE);
    const head = String(data?.BUDGET_HEAD || '').trim();
    if (!Number.isFinite(scheme) || scheme <= 0) throw new BadRequestException('Scheme is required');
    if (!head) throw new BadRequestException('Budget head is required');
    const type = normType(data?.ITEM_TYPE);
    const gl = data?.GL_ACNO !== undefined && data?.GL_ACNO !== null && String(data.GL_ACNO).trim() !== '' ? String(data.GL_ACNO).trim() : null;
    const existing = await this.schemeBudgetHeadRepository.findOne({ where: { SCHEME_CODE: scheme, ITEM_TYPE: type } });
    if (existing) {
      await this.schemeBudgetHeadRepository.update(existing.CODE, { BUDGET_HEAD: head, GL_ACNO: gl, USER_NAME: data?.USER_NAME } as any);
    } else {
      await this.schemeBudgetHeadRepository.insert({ SCHEME_CODE: scheme, ITEM_TYPE: type, BUDGET_HEAD: head, GL_ACNO: gl, USER_NAME: data?.USER_NAME } as any);
    }
    return true;
  }

  async deleteSchemeBudgetHead(code: any) {
    const id = Number(code);
    if (!Number.isFinite(id)) throw new BadRequestException('Invalid code');
    await this.schemeBudgetHeadRepository.delete(id);
    return true;
  }

  /** Default budget head for a scheme (both item types) – used by the cashbook screen. */
  async getSchemeBudgetHeadDefaults(schemeCode: any) {
    const m = this.schemeBudgetHeadRepository.manager;
    const [recurring, nonRecurring] = await Promise.all([
      resolveDefaultBudgetHead(m, schemeCode, 'Recurring'),
      resolveDefaultBudgetHead(m, schemeCode, 'Non Recurring'),
    ]);
    const rows = await this.schemeBudgetHeadRepository.find({ where: { SCHEME_CODE: Number(schemeCode) || 0 } });
    return {
      'Recurring': { BUDGET_HEAD: recurring, GL_ACNO: rows.find(r => r.ITEM_TYPE === 'Recurring')?.GL_ACNO || null },
      'Non Recurring': { BUDGET_HEAD: nonRecurring, GL_ACNO: rows.find(r => r.ITEM_TYPE === 'Non Recurring')?.GL_ACNO || null },
    };
  }

  async insertBudget(data) {
    const normalizeType = (t: any) => (/non[\s-]*rec/i.test(String(t || '')) ? 'Non Recurring' : 'Recurring');
    const incomingList: any[] = Array.isArray(data['budgetHeadName']) ? data['budgetHeadName'] : [];
    const existingRows = await this.bugetheadRepository.find({ where: { TRAN_NO: data.TRAN_NO } });
    const proposalForScheme = await this.proposalRepository.findOne({ where: { TRAN_NO: data.TRAN_NO } });

    await Promise.all(
      incomingList.map(async (element) => {
        const itemType = element.itemType ? normalizeType(element.itemType) : null;
        const matched = existingRows.find((row: any) => {
          if (row.ITEM_HEAD_CODE != element.value) return false;
          if (!itemType || !row.ITEM_TYPE) return true;
          return normalizeType(row.ITEM_TYPE) === itemType;
        });

        const rawHead = String(element?.Amount || '').trim();
        // default comes from the admin scheme configuration (falls back to A.2.P.51 / B.2.P.106)
        const budgetHeadVal = rawHead || await resolveDefaultBudgetHead(this.proposalRepository.manager, proposalForScheme?.SCHEME_CODE, itemType);
        const rawReceipt = String(element?.receipt || '').trim();
        const receiptHeadVal = rawReceipt || budgetHeadVal;

        if (matched) {
          const updateData = new TRNPMSPROPOSALBUDGETHEAD();
          updateData['BUDGET_HEAD'] = budgetHeadVal;
          updateData['RECEIPT_HEAD'] = receiptHeadVal;
          if (itemType) {
            updateData['ITEM_TYPE'] = itemType;
          }
          await this.bugetheadRepository.update(matched.CODE, updateData);
        } else {
          const gridData = new TRNPMSPROPOSALBUDGETHEAD();
          gridData['TRAN_NO'] = data.TRAN_NO;
          gridData['ITEM_HEAD_CODE'] = element?.value;
          if (itemType) {
            gridData['ITEM_TYPE'] = itemType;
          }
          gridData['STATUS_CODE'] = 0;
          gridData['BUDGET_HEAD'] = budgetHeadVal;
          gridData['RECEIPT_HEAD'] = receiptHeadVal;
          await this.bugetheadRepository.save(gridData);
        }

        // Keep TRNPMSPROPOSALPSANCTIONBUDGET.BUDGET_HEAD synced for the mapped head
        const sancWhere: any = { TRAN_NO: data.TRAN_NO, ITEM_HEAD_CODE: element?.value };
        if (itemType) {
          sancWhere.ITEM_TYPE = itemType;
        }
        await this.sanctionBudgetRepository.update(sancWhere, { BUDGET_HEAD: budgetHeadVal });
      })
    );
  }

  async insertReceipt(data) {
    let result = await this.bugetheadRepository.find({ where: { TRAN_NO: data.TRAN_NO } })
    if (result.length != 0) {
      const res1 = result.filter((page1) => data['budgetHeadName'].find(page2 => page1.ITEM_HEAD_CODE === page2.value))
      data['budgetHeadName'].forEach(element => {
        if (res1.find(data => data['ITEM_HEAD_CODE'] == element.value)) {
          let res = res1.find(data => data['ITEM_HEAD_CODE'] == element.value)
          let updateData = new TRNPMSPROPOSALBUDGETHEAD();
          updateData['RECEIPT_HEAD'] = element.receipt
          const add = this.bugetheadRepository.update(res.CODE, updateData);
          return add

        }
      });
    } else {
      if (data['budgetHeadName'].length != 0) {
        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((data['budgetHeadName']).map(async element => {
          let gridData = new TRNPMSPROPOSALBUDGETHEAD();
          gridData['TRAN_NO'] = data.TRAN_NO;
          gridData['ITEM_HEAD_CODE'] = element?.value;
          gridData['STATUS_CODE'] = 0;
          if (element.hasOwnProperty('receipt')) {
            gridData['RECEIPT_HEAD'] = element?.receipt;
          } else {
            gridData['RECEIPT_HEAD'] = '-';
          }

          let result1 = await this.bugetheadRepository.save(gridData)
        }));
      }
    }
  }


  async insertBankBranch(data) {
    let budget = new TRNPMSPROPOSALBUDGETHEADI()
    budget['TRAN_NO'] = data.TRAN_NO
    // budget['DATE'] = data.DATE
    // budget['RECEIPT_CODE_NUMBER'] = data.RECEIPT_CODE_NUMBER
    // budget['PAYMENT_CODE_NUMBER'] = data.PAYMENT_CODE_NUMBER
    budget['BANK_CODE'] = data.BANK_CODE
    budget['BANK_BRANCH_ID'] = data.BANK_BRANCH_ID
    budget['USER_NAME'] = data.USER_NAME
    budget['STATUS_CODE'] = 0
    let budgetInsert = await this.budgetRepository.insert(budget)
  }


  async insertSanctionBudget(data) {
    if (data.PROJECT_YEAR === 'second') {
      // console.log("data ->", data)
      try {
        const firstYear = await this.fundingAgencyRepository.findOne({
          where: {
            TRAN_NO: data.TRAN_NO,
            YEAR: 1,
          },
        });

        if (!firstYear) {
          throw new Error("First Year record not found.");
        }

        const value = Object.values(data.Document[0])[0];

        const matches = value.toString().match(/^data:(.+);base64,(.+)$/);

        if (!matches || matches.length !== 3) {
          throw new Error("Invalid file format.");
        }

        if (!fs.existsSync("upload")) {
          fs.mkdirSync("upload", { recursive: true });
        }

        if (!fs.existsSync(`upload/${data.TRAN_NO}`)) {
          fs.mkdirSync(`upload/${data.TRAN_NO}`, { recursive: true });
        }

        const buffer = Buffer.from(matches[2], "base64");

        const mimeType = value
          .toString()
          .match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0]
          .split("/");

        const file_path = `upload/${data.TRAN_NO}/${data.TRAN_NO}_secondsanction.${mimeType[1]}`;

        await fs.promises.writeFile(file_path, buffer);

        const { CODE, ...rest } = firstYear;

        const secondYear = this.fundingAgencyRepository.create({
          ...rest,
          YEAR: 2,
          SANCTION_LETTER_ATTACHMENT: file_path,
          STATUS_CODE: 1,

        });
        const savedData = await this.fundingAgencyRepository.save(secondYear);
        console.log("funding saved")

        // -----------------------------------------------------------------------------------------------------------------------------------------------
        const firstAmount = await this.SANCTIONAMOUNTRepository.findOne({
          where: {
            TRAN_NO: data.TRAN_NO,
            PROJECT_YEAR: 1,
          },
        });
        //  console.log("firstAmount",  firstAmount)
        if (firstAmount) {
          const { CODE, ...rest } = firstAmount;

          const secondAmount = this.SANCTIONAMOUNTRepository.create({
            ...rest,
            YEAR: data.YEAR,
            PROJECT_YEAR: 2,
            STATUS_CODE: 0,
          });

          await this.SANCTIONAMOUNTRepository.save(secondAmount);
          console.log("sanctionAmount saved")
        }



        const firstYearBudget = await this.sanctionBudgetRepository.find({
          where: {
            TRAN_NO: data.TRAN_NO,
            PROJECT_YEAR: 1,   // <-- YEAR नाही
          },
        });

        for (const budget of firstYearBudget) {

          const { CODE, ...rest } = budget;

          const secondYearBudget = this.sanctionBudgetRepository.create({
            ...rest,

            PROJECT_YEAR: 2,   // Project Year
            YEAR: rest.YEAR,   // 2026-2027 तसाच राहील

            HOD_APPROVAL: 0,
            DEPARTMENT_APPROVAL: 0,
            TABLE_APPROVAL: 0,
            STATUS_CODE: 0,
          });

          await this.sanctionBudgetRepository.save(secondYearBudget);
        }



        await this.fundingAgencyRepository.update(
          {
            TRAN_NO: data.TRAN_NO,
            YEAR: 1,
          },
          {
            STATUS_CODE: 4,
          }
        );
        return savedData;


      } catch (err) {
        console.error(err);
        throw err;
      }

    } else {

      let proposal = new TRNPMSPROPOSAL()

      proposal['FUNDING_AGENCY_STATUS'] = data.FUNDING_AGENCY_STATUS
      proposal['SANCTION_DATE'] = data.SANCTION_DATE
      proposal['PROJECT_START_DATE'] = data.PROJECT_START_DATE
      proposal['PROJECT_END_DATE'] = data.PROJECT_END_DATE
      proposal['SANCTION_REMARK'] = data.SANCTION_REMARK

      let updateProposal = await this.proposalRepository.update(data.TRAN_NO, proposal)

      // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
      await Promise.all((data.Document).map(async (element) => {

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
          const file_path: string = `upload/${data.TRAN_NO}/${data.TRAN_NO}_${uniqueFileId()}_sanction.${mimeType[1]}`;

          fs.writeFile(file_path, response.data, 'base64', function (err) {
            if (err) throw err
          })

          //update file path
          let funding = new TRNPMSPROPOSALFUNDINGAGENCIES()

          funding['STATUS_CODE'] = data.STATUS_CODE
          funding['SANCTION_LETTER_ATTACHMENT'] = file_path

          let updateFundingProposal = await this.fundingAgencyRepository.update({ TRAN_NO: data.TRAN_NO }, funding)
        }
      }));

      let Year

      if (data.YEAR == '') {
        data.budgetData[0].prosanctionedbudget.forEach(element => {
          Year = element.YEAR
        });
      } else {
        Year = data.YEAR
      }
      let result = await this.sanctionBudgetRepository.find({
        where: {
          TRAN_NO: data.TRAN_NO,
          YEAR: Year,

        }
      });

      var object = {}
      object['EmpRoleID'] = 7
      let userdata = await this.MSTEMPROLEDEFINERepository.createQueryBuilder('user')
        .leftJoinAndSelect('user.empRole', 'empRole')
        .leftJoinAndSelect('user.employeeid', 'employeeid')
        .where(object)
        .andWhere("employeeid.DPT_CODE = :code", { code: data.DEPARTMENT_CODE })
        .getOne()

      let proposalData = await this.proposalRepository.findOne({
        relations: ['emp', 'department', 'funAjency'],
        where: {
          TRAN_NO: data.TRAN_NO
        }
      })

      const data1 = {
        object: {
          "projectName": proposalData.PROJECT_NAME,
          "fundingAgencyName": proposalData.funAjency['NAME'],
          "piname": proposalData.SHORT_NAME,
          "deptName": proposalData.department['NAME'],
        },
      };

      if (result.length != 0) {
        let sancAmount = new SANCTIONAMOUNT()

        sancAmount['SANCTION_YEAR_AMOUNT'] = data.SANCTION_YEAR_AMOUNT
        sancAmount['TOTAL_SANCTION_AMT'] = data.TOTAL_SANCTION_AMT
        sancAmount['STATUS_CODE'] = 0
        sancAmount['PROJECT_YEAR'] = 1
        // sancAmount['CODE'] = data.tempSanctionAmount[0]['CODE']

        let Insert = await this.SANCTIONAMOUNTRepository.save(sancAmount)

        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((data.griddata).map(async element => {
          let budget = new TRNPMSPROPOSALPSANCTIONBUDGET()
          budget['TRAN_NO'] = element.TRAN_NO
          budget['ITEM_TYPE'] = element.ITEM_TYPE
          budget['ITEM_HEAD_CODE'] = element.ITEM_HEAD_CODE
          budget['BUDGET_HEAD'] = element.BUDGET_HEAD
          budget['ITEM_SUB_HEAD_CODE'] = element.ITEM_SUB_HEAD_CODE
          budget['ITEM_QTY'] = element.ITEM_QTY
          budget['ITEM_COST'] = element.ITEM_COST
          budget['ITEM_SANC_COST'] = element.ITEM_SANC_COST
          budget['ITEM_SANC_COST_TOTAL'] = element.ITEM_SANC_COST_TOTAL
          budget['PURCHASE_END_DATE'] = element.PURCHASE_END_DATE
          budget['USER_NAME'] = data.USER_NAME
          budget['HOD_APPROVAL'] = 0
          budget['DEPARTMENT_APPROVAL'] = 0
          budget['TABLE_APPROVAL'] = 0
          budget['STATUS_CODE'] = 0
          budget['CODE'] = element.CODE
          budget['YEAR'] = data.YEAR
          budget['PROJECT_YEAR'] = 1

          let budgetInsert = await this.sanctionBudgetRepository.save(budget)
        }));
        // const filePathName = path.resolve(__dirname, './template/piemail.ejs');
        // const htmlString = fs.readFileSync(filePathName).toString();

        // const ejsData = await ejs.render(htmlString, data1, function (res, req) {
        //   res.render('', data)
        // });

        // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata.employeeid['EMAIL'])
      } else {
        let sancAmount = new SANCTIONAMOUNT()
        sancAmount['TRAN_NO'] = data.TRAN_NO
        sancAmount['FUNDING_AGENCY_CODE'] = data.FUNDING_AGENCY_CODE
        sancAmount['SANCTION_YEAR_AMOUNT'] = data.SANCTION_YEAR_AMOUNT
        sancAmount['TOTAL_SANCTION_AMT'] = data.TOTAL_SANCTION_AMT
        sancAmount['SCHEME_CODE'] = data.SCHEME_CODE
        sancAmount['DEPARTMENT_CODE'] = data.DEPARTMENT_CODE
        sancAmount['EMP_CODE'] = data.EMP_CODE
        sancAmount['YEAR'] = data.YEAR
        sancAmount['STATUS_CODE'] = 0
        sancAmount['PROJECT_YEAR'] = 1

        let Insert = await this.SANCTIONAMOUNTRepository.save(sancAmount)
        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((data.griddata).map(async element => {
          let budget = new TRNPMSPROPOSALPSANCTIONBUDGET()
          budget['TRAN_NO'] = data.TRAN_NO
          budget['ITEM_TYPE'] = element.ITEM_TYPE
          budget['ITEM_HEAD_CODE'] = element.ITEM_HEAD_CODE
          budget['BUDGET_HEAD'] = element.BUDGET_HEAD
          budget['ITEM_SUB_HEAD_CODE'] = element.ITEM_SUB_HEAD_CODE
          budget['ITEM_QTY'] = element.ITEM_QTY
          budget['ITEM_COST'] = element.ITEM_COST
          budget['ITEM_SANC_COST'] = element.ITEM_SANC_COST
          budget['ITEM_SANC_COST_TOTAL'] = element.ITEM_SANC_COST_TOTAL
          // budget['PROPOSEDBUD'] = element.CODE
          budget['PURCHASE_END_DATE'] = element.PURCHASE_END_DATE
          budget['USER_NAME'] = data.USER_NAME
          budget['STATUS_CODE'] = 0
          budget['HOD_APPROVAL'] = 0
          budget['DEPARTMENT_APPROVAL'] = 0
          budget['TABLE_APPROVAL'] = 0
          budget['YEAR'] = data.YEAR
          budget['PROJECT_YEAR'] = 1

          let budgetInsert = await this.sanctionBudgetRepository.insert(budget)
        }));

        // const filePathName = path.resolve(__dirname, './template/piemail.ejs');
        // const htmlString = fs.readFileSync(filePathName).toString();

        // const ejsData = await ejs.render(htmlString, data1, function (res, req) {
        //   res.render('', data)
        // });

        // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata.employeeid['EMAIL'])
      }
    }
  }

  async sanctionBudgetHOD(data) {
    let date = new Date()
    let financeYear
    let finYear
    var sysDate = new Date()
    var year = sysDate.getFullYear();
    var month = new Date().getMonth();
    month > 2 ? finYear = year : finYear = year - 1
    let yr = finYear + 1
    financeYear = finYear + '-' + yr
    let result = await this.sanctionBudgetRepository.find({
      where: {
        TRAN_NO: data.TRAN_NO,
        YEAR: '2026-2027',

      }
    });
    // NEW (FY fallback): the lookup above used ONE financial year (today's FY, or a hard-coded '2026-2027'). A project sanctioned in another
    // financial year / a 2nd-year row matched nothing and the approval silently did nothing. If that year has no rows use all rows of the project.
    if (result.length == 0) { result = await this.sanctionBudgetRepository.find({ where: { TRAN_NO: data.TRAN_NO } }) }

    var object = {}
    object['EmpRoleID'] = 6

    let userdata1 = await this.proposalRepository.findOne({
      relations: ['emp', 'department', 'funAjency'],
      where: {
        TRAN_NO: data.TRAN_NO
      }
    })

    const data1 = {
      object: {
        "projectName": userdata1.PROJECT_NAME,
        "fundingAgencyName": userdata1.funAjency['NAME'],
        "piname": userdata1.SHORT_NAME,
        "deptName": userdata1.department['NAME'],
      },
    };

    let userdata = await this.MSTEMPROLEDEFINERepository.createQueryBuilder('user')
      .leftJoinAndSelect('user.empRole', 'empRole')
      .leftJoinAndSelect('user.employeeid', 'employeeid')
      .leftJoinAndSelect('employeeid.table', 'table')
      .where(object)
      .andWhere("table.CODE = :code", { code: data.AGENCY_CODE })
      .getOne()

    if (result.length != 0) {
      // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
      await Promise.all((result).map(async element => {
        let budget = new TRNPMSPROPOSALPSANCTIONBUDGET()
        budget['HOD_APPROVAL'] = data.HOD_APPROVAL
        budget['HOD_COMMENT'] = data.HOD_COMMENT
        budget['HOD_APPROVAL_DATE'] = date
        budget['TRAN_NO'] = data.TRAN_NO
        budget['DEPARTMENT_ALLOCATED_TABLE'] = userdata1.DEPARTMENT_ALLOCATED_TABLE
        let budgetInsert = await this.sanctionBudgetRepository.update(element.CODE, budget)
        // console.log(budgetInsert)
      }));

      if (data.HOD_APPROVAL == 1) {

        // const filePathName = path.resolve(__dirname, './template/hodapprovedemail.ejs');
        // const htmlString = fs.readFileSync(filePathName).toString();

        // const ejsData = await ejs.render(htmlString, data1, function (res, req) {
        //   res.render('', data1)
        // });

        // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata.employeeid['EMAIL'])

      } else {

        //   const filePathName = path.resolve(__dirname, './template/hodrejectedemail.ejs');
        //   const htmlString = fs.readFileSync(filePathName).toString();

        //   const ejsData = await ejs.render(htmlString, data1, function (res, req) {
        //     res.render('', data1)
        //   });

        //   this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata1.emp['EMAIL'])
        // }
      }
    }


  }

  // NEW (S4-10): the budget approval chain is HOD -> Project Dept -> Table. The lists already hide an item from the next person, so a call that
  // jumps a step used to leave the project stuck. FLOW_ORDER_CHECK=enforce (default) | warn | off
  private async assertBudgetStage(tranNo: any, needs: 'HOD_APPROVAL' | 'DEPARTMENT_APPROVAL', who: string) {
    const mode = process.env.FLOW_ORDER_CHECK || 'enforce';
    if (mode === 'off') { return; }
    const rows = await this.sanctionBudgetRepository.find({ where: { TRAN_NO: tranNo } });
    if (rows.length && !rows.some((r: any) => r[needs] == 1)) {
      const msg = who + ' approval is not possible yet: the previous approval step (' + (needs === 'HOD_APPROVAL' ? 'HOD' : 'Project Department') + ') is still pending for project ' + tranNo;
      console.warn('[FLOW_ORDER_CHECK] ' + msg);
      if (mode === 'enforce') { throw new BadRequestException(msg); }
    }
  }

  async sanctionBudgetTable(data) {
    if (data.TABLE_APPROVAL == 1) { await this.assertBudgetStage(data.TRAN_NO, 'DEPARTMENT_APPROVAL', 'Table'); }

    let date = new Date()
    let financeYear
    let finYear
    var sysDate = new Date()
    var year = sysDate.getFullYear();
    var month = new Date().getMonth();
    month > 2 ? finYear = year : finYear = year - 1
    let yr = finYear + 1
    financeYear = finYear + '-' + yr
    let result = await this.sanctionBudgetRepository.find({
      where: {
        TRAN_NO: data.TRAN_NO,
        // YEAR: financeYear,

      }
    });

    let userdata = await this.MSTEMPROLEDEFINERepository.createQueryBuilder('user')
      .leftJoinAndSelect('user.empRole', 'empRole')
      .leftJoinAndSelect('user.employeeid', 'employeeid')
      .where("empRole.CODE = :role", { role: 7 })
      .andWhere("employeeid.DPT_CODE = :code", { code: data.DPT_CODE })
      .getOne()

    let userdata1 = await this.MSTEMPROLEDEFINERepository.findOne({
      relations: ['employeeid'],
      where: {
        EmpRoleID: 9
      }
    })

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



    if (result.length != 0) {
      // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
      await Promise.all((result).map(async element => {
        let budget = new TRNPMSPROPOSALPSANCTIONBUDGET()
        budget['HOD_APPROVAL_DATE'] = date
        budget['TRAN_NO'] = data.TRAN_NO
        budget['ITEM_TYPE'] = element.ITEM_TYPE
        budget['ITEM_HEAD_CODE'] = element.ITEM_HEAD_CODE
        budget['BUDGET_HEAD'] = element.BUDGET_HEAD
        budget['ITEM_SUB_HEAD_CODE'] = element.ITEM_SUB_HEAD_CODE
        budget['ITEM_QTY'] = element.ITEM_QTY
        budget['ITEM_COST'] = element.ITEM_COST
        budget['ITEM_SANC_COST'] = element.ITEM_SANC_COST
        budget['PROPOSEDBUD'] = element.PROPOSEDBUD
        budget['PURCHASE_END_DATE'] = element.PURCHASE_END_DATE
        budget['CODE'] = element.CODE
        budget['STATUS_CODE'] = 0
        budget['TABLE_APPROVAL'] = data.TABLE_APPROVAL
        budget['TABLE_COMMENT'] = data.TABLE_COMMENT
        let budgetInsert = await this.sanctionBudgetRepository.save(budget)

      }));

      if (data.TABLE_APPROVAL == 1) {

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

    }


  }


  async sanctionBudgetDept(data) {
    if (data.DEPARTMENT_TABLE_ALLOCATION_STATUS == 1) { await this.assertBudgetStage(data.TRAN_NO, 'HOD_APPROVAL', 'Project Department'); }
    let date = new Date()
    let financeYear
    let finYear
    var sysDate = new Date()
    var year = sysDate.getFullYear();
    var month = new Date().getMonth();
    month > 2 ? finYear = year : finYear = year - 1
    let yr = finYear + 1
    financeYear = finYear + '-' + yr
    let result = await this.sanctionBudgetRepository.find({
      where: {
        TRAN_NO: data.TRAN_NO,
        YEAR: financeYear,

      }
    });
    // NEW (FY fallback): the lookup above used ONE financial year (today's FY, or a hard-coded '2026-2027'). A project sanctioned in another
    // financial year / a 2nd-year row matched nothing and the approval silently did nothing. If that year has no rows use all rows of the project.
    if (result.length == 0) { result = await this.sanctionBudgetRepository.find({ where: { TRAN_NO: data.TRAN_NO } }) }

    if (result.length != 0) {

      // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
      await Promise.all((result).map(async element => {
        let budget = new TRNPMSPROPOSALPSANCTIONBUDGET()
        budget['HOD_APPROVAL'] = element.HOD_APPROVAL
        budget['HOD_COMMENT'] = element.HOD_COMMENT
        budget['HOD_APPROVAL_DATE'] = element.HOD_APPROVAL_DATE
        budget['TRAN_NO'] = data.TRAN_NO
        budget['ITEM_TYPE'] = element.ITEM_TYPE
        budget['ITEM_HEAD_CODE'] = element.ITEM_HEAD_CODE
        budget['BUDGET_HEAD'] = element.BUDGET_HEAD
        budget['ITEM_SUB_HEAD_CODE'] = element.ITEM_SUB_HEAD_CODE
        budget['ITEM_QTY'] = element.ITEM_QTY
        budget['ITEM_COST'] = element.ITEM_COST
        budget['ITEM_SANC_COST'] = element.ITEM_SANC_COST
        budget['PROPOSEDBUD'] = element.PROPOSEDBUD
        budget['PURCHASE_END_DATE'] = element.PURCHASE_END_DATE
        budget['CODE'] = element.CODE
        budget['STATUS_CODE'] = 0
        budget['DEPARTMENT_APPROVAL'] = data.DEPARTMENT_TABLE_ALLOCATION_STATUS
        budget['DEPARTMENT_COMMENT'] = data.DEPT_COMMENT
        budget['DEPARTMENT_APPROVAL_DATE'] = date
        budget['DEPARTMENT_ALLOCATED_TABLE'] = data.DEPARTMENT_ALLOCATED_TABLE
        budget['TABLE_APPROVAL'] = 0
        let budgetInsert = await this.sanctionBudgetRepository.save(budget)
      }));
    }


  }
  async sanctionBudgettable(data) {
    let date = new Date()
    let financeYear
    let finYear
    var sysDate = new Date()
    var year = sysDate.getFullYear();
    var month = new Date().getMonth();
    month > 2 ? finYear = year : finYear = year - 1
    let yr = finYear + 1
    financeYear = finYear + '-' + yr
    let result = await this.sanctionBudgetRepository.find({
      where: {
        TRAN_NO: data.TRAN_NO,
        YEAR: financeYear,

      }
    });
    // NEW (FY fallback): the lookup above used ONE financial year (today's FY, or a hard-coded '2026-2027'). A project sanctioned in another
    // financial year / a 2nd-year row matched nothing and the approval silently did nothing. If that year has no rows use all rows of the project.
    if (result.length == 0) { result = await this.sanctionBudgetRepository.find({ where: { TRAN_NO: data.TRAN_NO } }) }

    if (result.length != 0) {

      // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
      await Promise.all((result).map(async element => {
        let budget = new TRNPMSPROPOSALPSANCTIONBUDGET()
        budget['HOD_APPROVAL'] = element.HOD_APPROVAL
        budget['HOD_COMMENT'] = element.HOD_COMMENT
        budget['HOD_APPROVAL_DATE'] = element.HOD_APPROVAL_DATE
        budget['TRAN_NO'] = data.TRAN_NO
        budget['ITEM_TYPE'] = element.ITEM_TYPE
        budget['ITEM_HEAD_CODE'] = element.ITEM_HEAD_CODE
        budget['BUDGET_HEAD'] = element.BUDGET_HEAD
        budget['ITEM_SUB_HEAD_CODE'] = element.ITEM_SUB_HEAD_CODE
        budget['ITEM_QTY'] = element.ITEM_QTY
        budget['ITEM_COST'] = element.ITEM_COST
        budget['ITEM_SANC_COST'] = element.ITEM_SANC_COST
        budget['PROPOSEDBUD'] = element.PROPOSEDBUD
        budget['PURCHASE_END_DATE'] = element.PURCHASE_END_DATE
        budget['CODE'] = element.CODE
        budget['STATUS_CODE'] = 0
        budget['DEPARTMENT_APPROVAL'] = element.DEPARTMENT_APPROVAL
        budget['DEPARTMENT_COMMENT'] = element.DEPARTMENT_COMMENT
        budget['DEPARTMENT_APPROVAL_DATE'] = element.DEPARTMENT_APPROVAL_DATE
        budget['DEPARTMENT_ALLOCATED_TABLE'] = element.DEPARTMENT_ALLOCATED_TABLE
        budget['TABLE_APPROVAL'] = 1
        budget['TABLE_COMMENT'] = data.TABLE_COMMENT
        budget['TABLE_APPROVAL_DATE'] = date
        let budgetInsert = await this.sanctionBudgetRepository.save(budget)

      }));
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
        if (!fs.existsSync(`upload/${data.TRAN_NO}`)) {
          fs.mkdirSync(`upload/${data.TRAN_NO}`, { recursive: true });
        }

        response.type = matches[1];

        response.data = Buffer.from(matches[2], 'base64');
        // const ext = mime.extension(response.type);

        // base64 encoded data doesn't contain commas
        let mimeType = value.toString().match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0].split("/");

        const buffer = Buffer.from(matches[2]);
        const file_size = (buffer.length / 1e+6).toString();
        const file_name = uniqueFileId();
        const file_path: string = `upload/${data.TRAN_NO}/${file_name}_${financeYear}_Budget_tableLetter.${mimeType[1]}`;
        fs.writeFile(file_path, response.data, 'base64', function (err) {
          if (err) throw err
        })


        let document = new TRNPMSBUDGETTABLEATTACH()
        document['TRAN_NO'] = data.TRAN_NO
        document['DOC_CODE'] = Number(key)
        document['ATTACH_PATH'] = file_path
        document['STATUS_CODE'] = 0
        document['USER_NAME'] = data.USER_NAME
        document['YEAR'] = financeYear

        const doc = this.TRNPMSBUDGETTABLEATTACHRepository.insert(document)
      }
    });

  }

  async edit(TRAN_NO): Promise<TRNPMSPROPOSAL> {
    return await this.proposalRepository.findOne({ where: TRAN_NO,
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposalAttachment.document', 'proposedBudget', 'proposedBudget.itemHead', 'fundingAgency', 'fundingAgencyAttach', 'SanctionBudgetTran', 'SanctionBudgetTran.SanctionBudgetItem', 'SanctionBudgetTran.SanctionBudgetItemSubHead', 'fundingAgencyAttach.fundingAgencyAttachDoc', 'tablebudgetattach', 'tablebudgetattach.tableAttachBudgetDoc', 'budgethead', 'paymentTran', 'sancamount'],
    });
  }
  async getBudgetHead(TRAN_NO): Promise<TRNPMSPROPOSALBUDGETHEAD[]> {
    return await this.bugetheadRepository.find({ where: TRAN_NO })

    // let result = await this.bugetheadRepository.createQueryBuilder("item")
    //   .leftJoinAndSelect("item.itemHead", "itemHead")
    //   .leftJoinAndSelect("item.itemSubHead", "itemSubHead")employeeid
    //   .leftJoinAndSelect("item.prosanctionedbudget", "prosanctionedbudget")
    //   .where({ 'TRAN_NO': TRAN_NO })
    //   .getMany()
    // return result
  }
  async getBudgetHeadI(TRAN_NO): Promise<TRNPMSPROPOSALBUDGETHEADI[]> {
    return await this.budgetRepository.find({ where: TRAN_NO })
  }

  async getcheckBudget(TRAN_NO): Promise<TRNPMSPROPOSALPSANCTIONBUDGET[]> {

    let result = await this.sanctionBudgetRepository.createQueryBuilder("item")
      .leftJoinAndSelect("item.SanctionBudgetItem", "SanctionBudgetItem")
      .leftJoinAndSelect("item.SanctionBudgetItemSubHead", "SanctionBudgetItemSubHead")
      .where({ 'TRAN_NO': TRAN_NO })
      .getMany()

    let data = await this.sanctionBudgetRepository.createQueryBuilder("item")
      .where({ 'TRAN_NO': TRAN_NO })
      .getMany();
    result.forEach(ele => {
      let staticArray = [];
      data.forEach(element => {
        if (ele.ITEM_SUB_HEAD_CODE == element.ITEM_SUB_HEAD_CODE) {
          let obj = {
            'Year': element.YEAR,
            'Amt': element.ITEM_SANC_COST,
          }
          staticArray.push(obj);
        }
      })
      ele['SectionYearData'] = staticArray;
    })
    return result;
  }

  async getcheckBudget1(TRAN_NO) {
    let array = []
    let data = await this.sanctionBudgetRepository.createQueryBuilder("item")
      .where({ 'TRAN_NO': TRAN_NO })
      .getMany()

    var newObject = data;
    // data.forEach(element => {

    //   let ele = []
    //   ele['ITEM_SANC_COST'] = element.ITEM_SANC_COST
    //   ele['YEAR'] = element.YEAR
    //   array.push(ele)
    // });

    newObject.forEach(ele => {

    })

    return array
  }

  async getBudget(TRAN_NO): Promise<TRNPMSPROPOSALPROPOSEDBUDGET[]> {
    return await this.TRNPMSPROPOSALPROPOSEDBUDGETRepository.createQueryBuilder("item")
      .leftJoinAndSelect("item.itemHead", "itemHead")
      .leftJoinAndSelect("item.itemSubHead", "itemSubHead")
      .leftJoinAndSelect("item.prosanctionedbudget", "prosanctionedbudget")
      .where({ 'TRAN_NO': TRAN_NO })
      .orderBy({
        'item.CODE': 'ASC',
        'prosanctionedbudget.CODE': 'ASC'
      })
      .getMany()
  }

  async load(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSALPROPOSEDBUDGET[]>> {

    // var object = {}
    // object['STATUS_CODE'] = 0
    // object['CHANNEL_APPROVAL_ALLOCATION'] = 0


    // const [data, recordsTotal] = await this.proposalRepository.findAndCount({
    //   relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget'],
    //   take: options.limit,
    //   skip: options.page,
    //   where: object,
    //   order: { TRAN_NO: 'DESC' }
    // });
    const [data, recordsTotal] = await this.TRNPMSPROPOSALPROPOSEDBUDGETRepository.createQueryBuilder('budget')
      .select(['budget.TRAN_NO'])
      .leftJoinAndSelect('budget.proposal', 'proposal')
      .leftJoinAndSelect('proposal.department', 'department')
      .leftJoinAndSelect('proposal.scheme', 'scheme')
      .leftJoinAndSelect('proposal.funAjency', 'funAjency')
      .distinctOn(["TRAN_NO"])
      .take(options.limit)
      .skip(options.page)
      .getManyAndCount()
    return new Pagination<TRNPMSPROPOSALPROPOSEDBUDGET[]>({
      data,
      recordsTotal,
    });


  }

  async load1(options: PaginationOptionsInterface,): Promise<Pagination1<TRNPMSPROPOSALBUDGETHEADI[]>> {
    // Include rows still awaiting initial payment OR remaining multi-year (e.g. 2nd year) grant installments
    const allRows = await this.budgetRepository.createQueryBuilder('budget')
      .leftJoinAndSelect('budget.budgetTran', 'budgetTran')
      .leftJoinAndSelect('budgetTran.department', 'department')
      .leftJoinAndSelect('budgetTran.scheme', 'scheme')
      .leftJoinAndSelect('budgetTran.funAjency', 'funAjency')
      .leftJoinAndSelect('budgetTran.paymentTran', 'paymentTran')
      .leftJoinAndSelect('budgetTran.sancamount', 'sancamount')
      .leftJoinAndSelect('budgetTran.SanctionBudgetTran', 'SanctionBudgetTran')
      .leftJoinAndSelect('budgetTran.proposedBudget', 'proposedBudget')
      .orderBy('budget.CODE', 'DESC')
      .getMany();

    const toNum = (v: any) => {
      const n = Number(String(v ?? '0').replace(/,/g, ''));
      return isFinite(n) ? n : 0;
    };

    const filtered = allRows.filter((row: any) => {
      if (Number(row.STATUS_CODE) === 0) return true;
      const p: any = row.budgetTran;
      if (!p) return false;
      const sancRows = p.sancamount || [];
      const sumYr = sancRows.reduce((s: number, r: any) => s + toNum(r.SANCTION_YEAR_AMOUNT), 0);
      const maxTot = sancRows.reduce((m: number, r: any) => Math.max(m, toNum(r.TOTAL_SANCTION_AMT)), 0);
      const budgetTot = (p.SanctionBudgetTran || []).reduce((s: number, r: any) => s + toNum(r.ITEM_SANC_COST || r.ITEM_COST), 0);
      const propTot = (p.proposedBudget || []).reduce((s: number, r: any) => s + toNum(r.ITEM_COST), 0);
      const totalSanction = Math.max(sumYr, maxTot) || budgetTot || propTot || toNum(p.TRAN_AMOUNT);
      const totalReceived = (p.paymentTran || []).reduce((s: number, r: any) => s + toNum(r.DEPOSIT_AMOUNT), 0);
      return totalSanction > 0 && totalReceived + 0.01 < totalSanction;
    });

    const pageStart = Number(options?.page) || 0;
    const limit = Number(options?.limit) || filtered.length || 10;
    const data = filtered.slice(pageStart, pageStart + limit);

    return new Pagination1<TRNPMSPROPOSALBUDGETHEADI[]>({
      data,
      recordsTotal: filtered.length,
    });


  }

  async loadPendingHodBD(options: PaginationOptionsInterface,): Promise<Pagination2<TRNPMSPROPOSAL[]>> {

    const [data, recordsTotal] = await this.proposalRepository.createQueryBuilder('proposal')
      .leftJoinAndSelect('proposal.tranType', 'tranType')
      .leftJoinAndSelect('proposal.department', 'department')
      .leftJoinAndSelect("proposal.scheme", "scheme")
      .leftJoinAndSelect("proposal.funAjency", "funAjency")
      .leftJoinAndSelect("proposal.proposalAttachment", "proposalAttachment")
      .leftJoinAndSelect("proposal.proposedBudget", "proposedBudget")
      .leftJoinAndSelect("proposal.SanctionBudgetTran", "SanctionBudgetTran")
      .where("SanctionBudgetTran.HOD_APPROVAL =:chart", { chart: 0 })
      .where("proposal.DEPT_CODE =:dept", { dept: options.filterData })
      .getManyAndCount()
    return new Pagination2<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }

  async loadPendingDeptBD(options: PaginationOptionsInterface,): Promise<Pagination2<TRNPMSPROPOSAL[]>> {


    const [data, recordsTotal] = await this.proposalRepository.createQueryBuilder('proposal')
      .leftJoinAndSelect('proposal.tranType', 'tranType')
      .leftJoinAndSelect('proposal.department', 'department')
      .leftJoinAndSelect("proposal.scheme", "scheme")
      .leftJoinAndSelect("proposal.funAjency", "funAjency")
      .leftJoinAndSelect("proposal.proposalAttachment", "proposalAttachment")
      .leftJoinAndSelect("proposal.proposedBudget", "proposedBudget")
      .leftJoinAndSelect("proposal.SanctionBudgetTran", "SanctionBudgetTran")
      .where("SanctionBudgetTran.HOD_APPROVAL =:chart", { chart: 1 })
      .andWhere("SanctionBudgetTran.DEPARTMENT_APPROVAL =:dept", { dept: 0 })
      .getManyAndCount()

    return new Pagination2<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });

  }

  async loadPendingTableBD(options: PaginationOptionsInterface,): Promise<Pagination2<TRNPMSPROPOSAL[]>> {

    const [data, recordsTotal] = await this.proposalRepository.createQueryBuilder('proposal')
      .leftJoinAndSelect('proposal.tranType', 'tranType')
      .leftJoinAndSelect('proposal.department', 'department')
      .leftJoinAndSelect("proposal.scheme", "scheme")
      .leftJoinAndSelect("proposal.funAjency", "funAjency")
      .leftJoinAndSelect("proposal.proposalAttachment", "proposalAttachment")
      .leftJoinAndSelect("proposal.proposedBudget", "proposedBudget")
      .leftJoinAndSelect("proposal.SanctionBudgetTran", "SanctionBudgetTran")
      .where("SanctionBudgetTran.DEPARTMENT_APPROVAL =:chart", { chart: 1 })
      .andWhere("SanctionBudgetTran.TABLE_APPROVAL =:dept", { dept: 0 })
      .andWhere("SanctionBudgetTran.DEPARTMENT_ALLOCATED_TABLE =:table", { table: options.filterData })
      .getManyAndCount()
    return new Pagination2<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }

  async loadPendingChannelBD(options: PaginationOptionsInterface,): Promise<Pagination2<TRNPMSPROPOSAL[]>> {

    const [data, recordsTotal] = await this.proposalRepository.createQueryBuilder('proposal')
      .leftJoinAndSelect('proposal.tranType', 'tranType')
      .leftJoinAndSelect('proposal.department', 'department')
      .leftJoinAndSelect("proposal.scheme", "scheme")
      .leftJoinAndSelect("proposal.funAjency", "funAjency")
      .leftJoinAndSelect("proposal.proposalAttachment", "proposalAttachment")
      .leftJoinAndSelect("proposal.proposedBudget", "proposedBudget")
      .leftJoinAndSelect("proposal.SanctionBudgetTran", "SanctionBudgetTran")
      .where("SanctionBudgetTran.TABLE_APPROVAL =:dept", { dept: 1 })
      .andWhere("SanctionBudgetTran.STATUS_CODE =:status", { status: 0 })
      .getManyAndCount()
    return new Pagination2<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }

  async loadProjectBD(options: PaginationOptionsInterface,): Promise<Pagination2<TRNPMSPROPOSAL[]>> {
    let finYear
    var sysDate = new Date()
    var year = sysDate.getFullYear();
    var month = new Date().getMonth();
    month > 2 ? finYear = year : finYear = year - 1
    let yr = finYear + 1
    let financeYear = finYear + '-' + yr
    // options.filterData = 40
    const [data, recordsTotal] = await this.proposalRepository.createQueryBuilder('proposal')
      .leftJoinAndSelect('proposal.tranType', 'tranType')
      .leftJoinAndSelect('proposal.department', 'department')
      .leftJoinAndSelect("proposal.scheme", "scheme")
      .leftJoinAndSelect("proposal.funAjency", "funAjency")
      .leftJoinAndSelect("proposal.proposalAttachment", "proposalAttachment")
      .leftJoinAndSelect("proposal.proposedBudget", "proposedBudget")
      .leftJoinAndSelect("proposal.SanctionBudgetTran", "SanctionBudgetTran")
      .leftJoinAndSelect("SanctionBudgetTran.SanctionBudgetItem", "SanctionBudgetItem")
      .leftJoinAndSelect("SanctionBudgetTran.SanctionBudgetItemSubHead", "SanctionBudgetItemSubHead")
      .leftJoinAndSelect("proposal.estTravelTranNo", "estTravelTranNo")
      .leftJoinAndSelect("proposal.ItemPurTranNo", "ItemPurTranNo")
      .where("proposal.TRAN_NO =:dept", { dept: options.filterData })
      .andWhere("SanctionBudgetTran.YEAR =:year", { year: financeYear })
      .getManyAndCount()

    // NEW (FY fallback): a project whose sanction rows belong to another financial year (or the 2nd year) was never listed
    if (recordsTotal === 0 && options.filterData) {
      const [data2, total2] = await this.proposalRepository.createQueryBuilder('proposal')
        .leftJoinAndSelect('proposal.tranType', 'tranType')
        .leftJoinAndSelect('proposal.department', 'department')
        .leftJoinAndSelect("proposal.scheme", "scheme")
        .leftJoinAndSelect("proposal.funAjency", "funAjency")
        .leftJoinAndSelect("proposal.proposalAttachment", "proposalAttachment")
        .leftJoinAndSelect("proposal.proposedBudget", "proposedBudget")
        .leftJoinAndSelect("proposal.SanctionBudgetTran", "SanctionBudgetTran")
        .leftJoinAndSelect("SanctionBudgetTran.SanctionBudgetItem", "SanctionBudgetItem")
        .leftJoinAndSelect("SanctionBudgetTran.SanctionBudgetItemSubHead", "SanctionBudgetItemSubHead")
        .leftJoinAndSelect("proposal.estTravelTranNo", "estTravelTranNo")
        .leftJoinAndSelect("proposal.ItemPurTranNo", "ItemPurTranNo")
        .where("proposal.TRAN_NO =:dept", { dept: options.filterData })
        .getManyAndCount()
      return new Pagination2<TRNPMSPROPOSAL[]>({ data: data2, recordsTotal: total2 });
    }

    return new Pagination2<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }


  // async loadProject1() {
  //   let response = []
  //   let data = await this.proposalRepository.find({
  //     relations: ['department', 'scheme', 'funAjency', 'proposedBudget', 'SanctionBudgetTran', 'SanctionBudgetTran.SanctionBudgetItem', 'SanctionBudgetTran.SanctionBudgetItemSubHead', 'estTravelTranNo', 'ItemPurTranNo'],
  //     order: { TRAN_NO: 'DESC' }
  //   });
  //   let TotExpcount = 0
  //   data.forEach(element => {
  //     let res = []
  //     let element1 = {}
  //     element.estTravelTranNo.forEach(ele => {
  //       TotExpcount = TotExpcount + Number(ele.ACTUAL_EXPENDITURE)
  //     })

  //     element.ItemPurTranNo.forEach(ele => {
  //       TotExpcount = TotExpcount + Number(ele.ITEM_COST)
  //     })
  //     var number = TotExpcount;
  //     let Exp = number.toLocaleString('en-IN');

  //     element.proposedBudget.forEach(ele => {
  //       let ele1 = {}
  //       let TotHeadCount = 0
  //       element.estTravelTranNo.forEach(value => {
  //         if (ele.ITEM_SUB_HEAD_CODE == value.ITEM_SUB_HEAD_CODE) {
  //           TotHeadCount = TotHeadCount + Number(value.ACTUAL_EXPENDITURE)
  //         }

  //       });
  //       element.ItemPurTranNo.forEach(value => {
  //         if (ele.ITEM_SUB_HEAD_CODE == value.ITEM_SUB_HEAD_CODE) {
  //           TotHeadCount = TotHeadCount + Number(value.ITEM_COST)
  //         }
  //       })
  //       var number = TotHeadCount;
  //       let Exp = number.toLocaleString('en-IN');
  //       ele['TotHeadCount'] = (Exp) + '.00'
  //       ele1['ITEM_TYPE'] = ele['ITEM_TYPE']
  //       ele1['ITEM_HEAD_NAME'] = ele['ITEM_HEAD_NAME']
  //       ele1['ITEM_SUB_HEAD_NAME'] = ele['ITEM_SUB_HEAD_NAME']
  //       ele1['ITEM_COST'] = ele['ITEM_COST']
  //       ele1['TotHeadCount'] = ele['TotHeadCount']

  //       res.push(ele1)

  //     })
  //     element1['PROJECT_NAME'] = element.PROJECT_NAME
  //     element1['NAME'] = element.SHORT_NAME
  //     element1['SCHEME'] = element.scheme['NAME']
  //     element1['AGENCY'] = element.funAjency['NAME']
  //     element1['DEPARTMENT'] = element.department['NAME']
  //     element1['Expenses'] = (Exp) + '.00'
  //     element1['BUDGET'] = res
  //     response.push(element1)

  //   });

  //   return response
  // }
}
