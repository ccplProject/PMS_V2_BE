import { uniqueFileId } from '../../common/unique-file-id';
import { Injectable } from '@nestjs/common';
import { TRNPMSPROPOSAL } from '../../entity/TRNPMSPROPOSAL.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TRNPMSPROPOSALFUNDINGAGENCIES } from 'src/entity/TRNPMSPROPOSALFUNDINGAGENCIES.entity';
import { PaginationOptionsInterface } from 'src/pagination/pagination.option.interface';
import { Pagination } from '../proposal/proposal-pagination/pagination';
import * as fs from 'fs';
import { TRNPMSPROPOSALPSANCTIONBUDGET } from 'src/entity/TRNPMSPROPOSALPSANCTIONBUDGET.entity';
import { SANCTIONAMOUNT } from 'src/entity/SANCTIONAMOUNT.entity';
@Injectable()
export class SanctionApprovalService {

  constructor(
    @InjectRepository(TRNPMSPROPOSAL) private readonly proposalRepository: Repository<TRNPMSPROPOSAL>,
    @InjectRepository(TRNPMSPROPOSALFUNDINGAGENCIES) private readonly fundingAgencyRepository: Repository<TRNPMSPROPOSALFUNDINGAGENCIES>,
    @InjectRepository(TRNPMSPROPOSALPSANCTIONBUDGET) private readonly sanctionBudgetRepository: Repository<TRNPMSPROPOSALPSANCTIONBUDGET>,
    @InjectRepository(SANCTIONAMOUNT) private readonly SANCTIONAMOUNTRepository: Repository<SANCTIONAMOUNT>,

  ) { }

  async update(data) {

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

    if (result.length != 0) {

      // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
      await Promise.all((data.budgetData).map(async element => {
        let budget = new TRNPMSPROPOSALPSANCTIONBUDGET()
        budget['TRAN_NO'] = data.TRAN_NO
        budget['ITEM_TYPE'] = element.ITEM_TYPE
        budget['ITEM_HEAD_CODE'] = element.ITEM_HEAD_CODE
        budget['BUDGET_HEAD'] = element.BUDGET_HEAD
        budget['ITEM_SUB_HEAD_CODE'] = element.ITEM_SUB_HEAD_CODE
        budget['ITEM_QTY'] = element.ITEM_QTY
        budget['ITEM_COST'] = element.ITEM_COST
        budget['ITEM_SANC_COST'] = element.ITEM_SANC_COST
        budget['PURCHASE_END_DATE'] = element.PURCHASE_END_DATE
        budget['USER_NAME'] = data.USER_NAME
        budget['HOD_APPROVAL'] = 0
        budget['DEPARTMENT_APPROVAL'] = 0
        budget['TABLE_APPROVAL'] = 0
        budget['STATUS_CODE'] = 0
        budget['CODE'] = element.prosanctionedbudget[0].CODE
        budget['YEAR'] = data.YEAR
        let budgetInsert = await this.sanctionBudgetRepository.save(budget)
      }));
    } else {
      let sancAmount = new SANCTIONAMOUNT()
      sancAmount['TRAN_NO'] = data.TRAN_NO
      sancAmount['FUNDING_AGENCY_CODE'] = data.FUNDING_AGENCY_CODE
      sancAmount['SANCTION_YEAR_AMOUNT'] = data.SANCTION_YEAR_AMOUNT
      sancAmount['SCHEME_CODE'] = data.SCHEME_CODE
      sancAmount['DEPARTMENT_CODE'] = data.DEPARTMENT_CODE
      sancAmount['EMP_CODE'] = data.EMP_CODE
      sancAmount['YEAR'] = data.YEAR
      sancAmount['STATUS_CODE'] = 0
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
        budget['PROPOSEDBUD'] = element.CODE
        budget['PURCHASE_END_DATE'] = element.PURCHASE_END_DATE
        budget['USER_NAME'] = data.USER_NAME
        budget['STATUS_CODE'] = 0
        budget['HOD_APPROVAL'] = 0
        budget['DEPARTMENT_APPROVAL'] = 0
        budget['TABLE_APPROVAL'] = 0
        budget['YEAR'] = data.YEAR
        let budgetInsert = await this.sanctionBudgetRepository.insert(budget)
      }));
    }
  }

  async updateHOD(data) {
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
    if (result.length != 0) {
      // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
      await Promise.all((data.budgetData).map(async element => {
        let budget = new TRNPMSPROPOSALPSANCTIONBUDGET()
        budget['HOD_APPROVAL'] = 1
        budget['CODE'] = element.prosanctionedbudget[0].CODE
        budget['YEAR'] = data.YEAR
        let budgetInsert = await this.sanctionBudgetRepository.save(budget)
      }));
    } else {
      let sancAmount = new SANCTIONAMOUNT()
      sancAmount['TRAN_NO'] = data.TRAN_NO
      sancAmount['FUNDING_AGENCY_CODE'] = data.FUNDING_AGENCY_CODE
      sancAmount['SANCTION_YEAR_AMOUNT'] = data.SANCTION_YEAR_AMOUNT
      sancAmount['SCHEME_CODE'] = data.SCHEME_CODE
      sancAmount['DEPARTMENT_CODE'] = data.DEPARTMENT_CODE
      sancAmount['EMP_CODE'] = data.EMP_CODE
      sancAmount['YEAR'] = data.YEAR
      sancAmount['STATUS_CODE'] = 0
      let Insert = await this.SANCTIONAMOUNTRepository.save(sancAmount)

    }

  }

  async statusCodeOneData(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {
    var object = {}
    object['STATUS_CODE'] = 1
    object['FUNDING_AGENCY_STATUS'] = 1
    object['DEPARTMENT_ALLOCATED_TABLE'] = options.filterData;
    let data1 = []
    let [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'budgetTran','budgethead'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    let count = 0
    data.forEach(element => {
      console.log("element", element )
      if (element.budgethead.length == 0) {
        data1.push(element)
        count = count + 1
      }
    });
    data = data1
    console.log("data -", data)
    recordsTotal = count
    return new Pagination<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }

  async statusCodeOneDataCash(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {
    var object = {}
    object['STATUS_CODE'] = 1
    object['FUNDING_AGENCY_STATUS'] = 1
    let data1 = []
    let [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'budgetTran','budgethead'],
      take: options.limit,
      skip: options.page,
      where: object,
      order: { TRAN_NO: 'DESC' }
    });
    let count = 0
    data.forEach(element => {
  console.log("vinu",element)
      if (element.budgetTran.length == 0) {
        data1.push(element)
        count = count + 1
      }
    });
    data = data1
    recordsTotal = count
    return new Pagination<TRNPMSPROPOSAL[]>({
      data,
      recordsTotal,
    });
  }


  async statusCodeOneDataEMP(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSAL[]>> {
    var object = {}
    object['FUNDING_AGENCY_STATUS'] = 1
    object['EMP_CODE'] = options.filterData
    const [data, recordsTotal] = await this.proposalRepository.findAndCount({
      relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget'],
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

  private parseOptionalInt(value: any): number | null {
    if (value === undefined || value === null) {
      return null;
    }
    const text = String(value).trim();
    if (!text) {
      return null;
    }
    const parsed = parseInt(text, 10);
    return Number.isFinite(parsed) ? parsed : null;
  }

  async getItemHead(data) {
    const tranNo = this.parseOptionalInt(data?.TRAN_NO);
    if (tranNo === null) {
      return [];
    }
    return await this.sanctionBudgetRepository.find({ where: { TRAN_NO: tranNo, ITEM_TYPE: data?.ITEM_TYPE } });
  }
}
