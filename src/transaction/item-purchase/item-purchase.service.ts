import { uniqueFileId } from '../../common/unique-file-id';
import { Inject, Injectable, BadRequestException, Logger } from '@nestjs/common';
import { TRNPMSPROPOSALPSANCTIONBUDGET } from 'src/entity/TRNPMSPROPOSALPSANCTIONBUDGET.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, MoreThan, Not, Repository } from 'typeorm';
import * as fs from 'fs';
import { PaginationOptionsInterface } from 'src/pagination/pagination.option.interface';
import { Pagination } from './item-pagination/pagination';
import { REQUESTITEMPURCHASEPERMISSION } from '../../entity/REQUESTITEMPURCHASEPERMISSION.entity';
import { REQUESTITEMPURCHASEPERMISSIONATTACH } from '../../entity/REQUESTITEMPURCHASEPERMISSIONATTACH.entity';
import { TRNITEMPURCHASEPERMISSIONCHANNEL } from '../../entity/TRNITEMPURCHASEPERMISSIONCHANNEL.entity';
import { MSTDOCUMENT_FLOW_MASTER } from '../../entity/MSTDOCUMENT_FLOW_MASTER.entity';
import { ASACTUALITEMPURCHASE } from '../../entity/ASACTUALITEMPURCHASE.entity'
import { ASACTUALITEMPURCHASEATTACH } from '../../entity/ASACTUALITEMPURCHASEATTACH.entity'
import { CHECKCHANNELPRIORITY } from 'src/entity/CHECKCHANNELPRIORITY.entity';
import { TRNPMSPROPOSAL } from 'src/entity/TRNPMSPROPOSAL.entity';
import { MailService } from 'src/mail/mail.service';
import { MSTEMPROLEDEFINE } from 'src/entity/MSTEMPROLEDEFINE.entity';
import { MSTFUNDINGAGENCY } from 'src/entity/MSTFUNDINGAGENCY.entity';
import { MSTCOMMDEPARTMENT } from 'src/entity/MSTCOMMDEPARTMENT.entity';
import { assertProjectYearNotPassed } from 'src/utility/project-lock.util';
import { assertYearOpen, currentProjectYear, projectYearOf, recordYear } from 'src/utility/project-year.util';
var path = require('path');
const ejs = require('ejs');
@Injectable()
export class ItemPurchaseService {
    constructor(
        @Inject(MailService) private readonly _MailService: MailService,
        @InjectRepository(REQUESTITEMPURCHASEPERMISSION) private readonly REQUESTITEMPURCHASEPERMISSIONRepository: Repository<REQUESTITEMPURCHASEPERMISSION>,
        @InjectRepository(REQUESTITEMPURCHASEPERMISSIONATTACH) private readonly REQUESTITEMPURCHASEPERMISSIONATTACHRepository: Repository<REQUESTITEMPURCHASEPERMISSIONATTACH>,
        @InjectRepository(ASACTUALITEMPURCHASE) private readonly ASACTUALITEMPURCHASERepository: Repository<ASACTUALITEMPURCHASE>,
        @InjectRepository(ASACTUALITEMPURCHASEATTACH) private readonly ASACTUALITEMPURCHASEATTACHRepository: Repository<ASACTUALITEMPURCHASEATTACH>,
        @InjectRepository(MSTDOCUMENT_FLOW_MASTER) private readonly docflowRepository: Repository<MSTDOCUMENT_FLOW_MASTER>,
        @InjectRepository(CHECKCHANNELPRIORITY) private readonly checkChannelRepository: Repository<CHECKCHANNELPRIORITY>,
        @InjectRepository(TRNPMSPROPOSAL) private readonly proposalRepository: Repository<TRNPMSPROPOSAL>,
        @InjectRepository(TRNITEMPURCHASEPERMISSIONCHANNEL) private readonly TRNITEMPURCHASEPERMISSIONCHANNELRepository: Repository<TRNITEMPURCHASEPERMISSIONCHANNEL>,
        @InjectRepository(MSTEMPROLEDEFINE) private readonly MSTEMPROLEDEFINERepository: Repository<MSTEMPROLEDEFINE>,
        @InjectRepository(MSTFUNDINGAGENCY) private readonly MSTFUNDINGAGENCYRepository: Repository<MSTFUNDINGAGENCY>,
        @InjectRepository(MSTCOMMDEPARTMENT) private readonly MSTCOMMDEPARTMENTRepository: Repository<MSTCOMMDEPARTMENT>,
    ) { }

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

    //status code 0 datatable api
    async statusCodeZeroData(options: PaginationOptionsInterface,): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION[]>> {
        const deptCode = this.parseOptionalInt(options.filterData);
        if (deptCode === null) {
            return new Pagination<REQUESTITEMPURCHASEPERMISSION[]>({ data: [], recordsTotal: 0 });
        }
        var object = {}
        object['HOD_APPROVAL'] = 0
        let [data, recordsTotal] = await this.REQUESTITEMPURCHASEPERMISSIONRepository.findAndCount({
            relations: ['itemTran', 'itemCode', 'itemSubCode', 'itemPurMode', 'itemTran.tranType', 'itemTran.department', 'itemTran.scheme', 'itemTran.funAjency'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });
        let newdata = []
        let count = 0
        if (data.length != 0) {
            for (let i = 0; i <= data.length - 1; i++) {
                if (deptCode == data[i]?.['itemTran']?.['department']?.['CODE']) {
                    newdata.push(data[i])
                    count++
                }
            }
            data = newdata
            recordsTotal = count
        }

        return new Pagination<REQUESTITEMPURCHASEPERMISSION[]>({
            data,
            recordsTotal,
        });
    }

    async statusCodetwoData(options: PaginationOptionsInterface,): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION[]>> {
        const filterVal = this.parseOptionalInt(options.filterData);
        var object = {}
        object['HOD_APPROVAL'] = 1
        object['CHANNEL_APPROVAL_ALLOCATION'] = 2
        let [data, recordsTotal] = await this.REQUESTITEMPURCHASEPERMISSIONRepository.findAndCount({
            relations: ['itemTran', 'itemCode', 'itemSubCode', 'itemPurMode', 'itemTran.tranType', 'itemTran.department', 'itemTran.scheme', 'itemTran.funAjency'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });
        let newdata = []
        let count = 0
        if (data.length != 0) {
            for (let i = 0; i <= data.length - 1; i++) {
                if (filterVal !== null && (filterVal == data[i]?.['itemTran']?.['DEPARTMENT_ALLOCATED_TABLE'] || filterVal == data[i]?.['DEPARTMENT_ALLOCATED_TABLE'])) {
                    newdata.push(data[i])
                    count++
                }
            }
            data = newdata
            recordsTotal = count
        }

        return new Pagination<REQUESTITEMPURCHASEPERMISSION[]>({
            data,
            recordsTotal,
        });
    }

    async hodasdata(options: PaginationOptionsInterface,): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION[]>> {
        var object = {}
        let [data, recordsTotal] = await this.REQUESTITEMPURCHASEPERMISSIONRepository.findAndCount({
            relations: ['itemTran', 'itemCode', 'itemSubCode', 'itemPurMode', 'itemTran.tranType', 'itemTran.department', 'itemTran.scheme', 'itemTran.funAjency', 'ItemPermission'],
            take: options.limit,
            skip: options.page,
            order: { CODE: 'DESC' }
        });
        let newdata = []
        let count = 0
        if (data.length != 0) {
            for (let i = 0; i <= data.length - 1; i++) {
                if (data[i]['ItemPermission'].length != 0) {
                    if (options.filterData == data[i]['itemTran']['department']['CODE']) {
                        // OLD: if (data[i]['ItemPermission'].find((obj) => obj.HOD_APPROVAL != 1)) {
                        // NEW: rows auto-created at final approval are drafts (STATUS_CODE 9) until the PI submits the real
                        // purchase; HOD must not see the request before that.
                        if (data[i]['ItemPermission'].find((obj) => obj.HOD_APPROVAL != 1 && Number(obj.STATUS_CODE) !== 9)) {
                            newdata.push(data[i])
                            count++
                        }


                    }
                }
            }

            data = newdata
            recordsTotal = count
        }

        return new Pagination<REQUESTITEMPURCHASEPERMISSION[]>({
            data,
            recordsTotal,
        });
    }

    async hodasdata1(options: PaginationOptionsInterface,): Promise<Pagination<any>> {
        const [rows, recordsTotal] = await this.ASACTUALITEMPURCHASERepository.findAndCount({
            relations: ['ItemPurTranNo', 'ItemPurTranNo.tranType', 'ItemPurTranNo.department', 'ItemPurTranNo.scheme', 'ItemPurTranNo.funAjency', 'ItemPermission'],
            take: options.limit,
            skip: options.page,
            // OLD: where: { HOD_APPROVAL: 0 },
            // NEW: drafts (STATUS_CODE 9 = auto-created, the PI has not submitted the bill yet) must not appear in the HOD list
            where: [{ HOD_APPROVAL: 0, STATUS_CODE: Not(9) }, { HOD_APPROVAL: 0, STATUS_CODE: IsNull() }],
            order: { CODE: 'DESC' }
        });
        const data = rows.map(row => ({
            ...row,
            itemTran: row.ItemPurTranNo,
        }));
        return new Pagination<any>({
            data: data as any,
            recordsTotal,
        });
    }

    async financeActualPending(options: PaginationOptionsInterface): Promise<Pagination<any>> {
        const [rows, recordsTotal] = await this.ASACTUALITEMPURCHASERepository.findAndCount({
            relations: ['ItemPurTranNo', 'ItemPurTranNo.tranType', 'ItemPurTranNo.department', 'ItemPurTranNo.scheme', 'ItemPurTranNo.funAjency', 'ItemPermission'],
            take: options.limit,
            skip: options.page,
            where: { HOD_APPROVAL: 1 },
            order: { CODE: 'DESC' }
        });
        const data = rows.map(row => ({
            ...row,
            itemTran: row.ItemPurTranNo,
        }));
        return new Pagination<any>({
            data: data as any,
            recordsTotal,
        });
    }



    //status code 0 datatable api
    async statusCodeZeroTable(options: PaginationOptionsInterface,): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION[]>> {
        const filterVal = this.parseOptionalInt(options.filterData);
        let [data, recordsTotal] = await this.REQUESTITEMPURCHASEPERMISSIONRepository.findAndCount({
            // OLD: relations: ['itemTran', 'itemCode', 'itemSubCode', 'itemPurMode', 'itemTran.tranType', 'itemTran.department', 'itemTran.scheme', 'itemTran.funAjency'],
            // NEW: also load 'ItemID' (channel approval/reject rows) so the clerk list can show who rejected and the comment
            relations: ['itemTran', 'itemCode', 'itemSubCode', 'itemPurMode', 'itemTran.tranType', 'itemTran.department', 'itemTran.scheme', 'itemTran.funAjency', 'ItemID'],
            take: options.limit,
            skip: options.page,
            where: [
                { HOD_APPROVAL: 1, CHANNEL_APPROVAL_ALLOCATION: 0, STATUS_CODE: 0 },
                { HOD_APPROVAL: 1, CHANNEL_APPROVAL_ALLOCATION: 2, STATUS_CODE: 2 }
            ],
            order: { CODE: 'DESC' }
        });
        let newdata = []
        let count = 0
        for (let i = 0; i <= data.length - 1; i++) {
            if (filterVal !== null && (filterVal == data[i]?.['itemTran']?.['DEPARTMENT_ALLOCATED_TABLE'] || filterVal == data[i]?.['DEPARTMENT_ALLOCATED_TABLE'])) {
                newdata.push(data[i])
                count++
            }
        }
        data = newdata
        recordsTotal = count
        return new Pagination<REQUESTITEMPURCHASEPERMISSION[]>({
            data,
            recordsTotal,
        });
    }


    async statusCodeZeroSuperident(options: PaginationOptionsInterface,): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION[]>> {
        var object = {}
        object['CHANNEL_APPROVAL_ALLOCATION'] = 1
        object['STATUS_CODE'] = 0
        let [data, recordsTotal] = await this.REQUESTITEMPURCHASEPERMISSIONRepository.findAndCount({
            relations: ['itemTran', 'itemCode', 'itemSubCode', 'itemPurMode', 'itemTran.tranType', 'itemTran.department', 'itemTran.scheme', 'itemTran.funAjency', 'ItemID'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });
        return new Pagination<REQUESTITEMPURCHASEPERMISSION[]>({
            data,
            recordsTotal,
        });
    }

    //status code 1 datatable api
    async statusCodeOneData(options: PaginationOptionsInterface,): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION[]>> {
        var object = {}
        object['STATUS_CODE'] = 1
        const [data, recordsTotal] = await this.REQUESTITEMPURCHASEPERMISSIONRepository.findAndCount({
            relations: ['itemTran', 'itemCode', 'itemSubCode', 'itemPurMode', 'itemTran.tranType', 'itemTran.department', 'itemTran.scheme', 'itemTran.funAjency'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });
        return new Pagination<REQUESTITEMPURCHASEPERMISSION[]>({
            data,
            recordsTotal,
        });
    }

    async statusCodeOneDataAS(options: PaginationOptionsInterface,): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION[]>> {
        var object = {}
        object['STATUS_CODE'] = 1
        let [data, recordsTotal] = await this.REQUESTITEMPURCHASEPERMISSIONRepository.findAndCount({
            relations: ['itemTran', 'itemCode', 'itemSubCode', 'itemPurMode', 'itemTran.tranType', 'itemTran.department', 'itemTran.scheme', 'itemTran.funAjency', 'ItemPermission'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });

        let newdata = []
        let count = 0
        if (data.length != 0) {
            for (let i = 0; i <= data.length - 1; i++) {
                if (data[i]['ItemPermission'].length != 0) {
                    if (data[i]['ItemPermission'].find((obj) => obj.HOD_APPROVAL == 1 && obj.IS_APPROVED_FINANCE != 1)) {
                        newdata.push(data[i])
                        count++
                    }
                }
            }

        }
        data = newdata
        recordsTotal = count
        return new Pagination<REQUESTITEMPURCHASEPERMISSION[]>({
            data,
            recordsTotal,
        });
    }
    //status code 1 datatable api
    async statusCodeOneDatachannel(options: PaginationOptionsInterface,): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION[]>> {
        var object = {}
        object['CHANNEL_APPROVAL_ALLOCATION'] = 1
        object['STATUS_CODE'] = 1
        let [data, recordsTotal] = await this.REQUESTITEMPURCHASEPERMISSIONRepository.findAndCount({
            relations: ['itemTran', 'itemCode', 'itemSubCode', 'itemPurMode', 'itemTran.tranType', 'itemTran.department', 'itemTran.scheme', 'itemTran.funAjency', 'ItemID'],
            // take: options.limit,
            // skip: options.   page,
            where: object,
            order: { CODE: 'DESC' }
        });

        // let count = 0
        // let newData = []
        // if (data.length != 0) {
        //     for (let i = 0; i <= data.length - 1; i++) {
        //         if (data[i].STATUS_CODE == 0 || data[i].STATUS_CODE == 2) {

        //             if (options.filterData == 9) {
        //                 if (data[i].ItemID.length == 0) {
        //                     newData.push(data[i])
        //                     count++
        //                 } else {
        //                     if (data[i].ItemID[data[i].ItemID.length - 1].Priority == options.filterData + 1) {
        //                         if (data[i].ItemID[data[i].ItemID.length - 1].STATUS_CODE == 2) {
        //                             newData.push(data[i])
        //                             count++
        //                         }
        //                     }
        //                 }
        //             } else {
        //                 if (data[i].ItemID.length != 0) {
        //                     if (data[i].ItemID[data[i].ItemID.length - 1].Priority == options.filterData - 1) {
        //                         if (data[i].ItemID[data[i].ItemID.length - 1].STATUS_CODE == 1) {
        //                             newData.push(data[i])
        //                             count++
        //                         }
        //                     } else if (data[i].ItemID[data[i].ItemID.length - 1].Priority == options.filterData + 1) {
        //                         if (data[i].ItemID[data[i].ItemID.length - 1].STATUS_CODE == 2) {
        //                             newData.push(data[i])
        //                             count++
        //                         }
        //                     }
        //                 }
        //             }
        //         }
        //     }
        // }

        // data = newData
        // recordsTotal = count

        return new Pagination<REQUESTITEMPURCHASEPERMISSION[]>({
            data,
            recordsTotal,
        });
    }



    async statusCodeZeroDataChannel(options: PaginationOptionsInterface,): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION[]>> {
        let [data, recordsTotal] = await this.REQUESTITEMPURCHASEPERMISSIONRepository.findAndCount({
            relations: ['itemTran', 'itemCode', 'itemSubCode', 'itemPurMode', 'itemTran.tranType', 'itemTran.department', 'itemTran.scheme', 'itemTran.funAjency', 'ItemID'],
            take: options.limit,
            skip: options.page,
            where: [
                { CHANNEL_APPROVAL_ALLOCATION: 1, STATUS_CODE: 0 },
                { CHANNEL_APPROVAL_ALLOCATION: 1, STATUS_CODE: 2 }
            ],
            order: { CODE: 'DESC' }
        });

        return new Pagination<REQUESTITEMPURCHASEPERMISSION[]>({
            data,
            recordsTotal,
        });
    }


    //status code 2 datatable api
    async statusCodeTwoData(options: PaginationOptionsInterface,): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION[]>> {
        var object = {}
        object['STATUS_CODE'] = 2
        const [data, recordsTotal] = await this.REQUESTITEMPURCHASEPERMISSIONRepository.findAndCount({
            relations: ['itemTran', 'itemCode', 'itemSubCode', 'itemPurMode', 'itemTran.tranType', 'itemTran.department', 'itemTran.scheme', 'itemTran.funAjency'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });
        return new Pagination<REQUESTITEMPURCHASEPERMISSION[]>({
            data,
            recordsTotal,
        });
    }


    //status code 1 with emp code datatable api
    async statusCodeOneDataEmpCode(options: PaginationOptionsInterface,): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION[]>> {
        const empCode = this.parseOptionalInt(options.filterData);
        if (empCode === null) {
            return new Pagination<REQUESTITEMPURCHASEPERMISSION[]>({ data: [], recordsTotal: 0 });
        }
        var object = {}
        object['STATUS_CODE'] = 1
        object['EMP_CODE'] = empCode
        const [data, recordsTotal] = await this.REQUESTITEMPURCHASEPERMISSIONRepository.findAndCount({
            relations: ['itemTran', 'itemCode', 'itemSubCode', 'itemPurMode', 'itemTran.tranType', 'itemTran.department', 'itemTran.scheme', 'itemTran.funAjency'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });

        return new Pagination<REQUESTITEMPURCHASEPERMISSION[]>({
            data,
            recordsTotal,
        });

    }

    //status code 0 with emp code datatable api
    async statusCodeZeroDataEmpCode(options: PaginationOptionsInterface,): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION[]>> {
        const empCode = this.parseOptionalInt(options.filterData);
        if (empCode === null) {
            return new Pagination<REQUESTITEMPURCHASEPERMISSION[]>({ data: [], recordsTotal: 0 });
        }
        var object = {}
        object['STATUS_CODE'] = 0
        object['EMP_CODE'] = empCode
        const [data, recordsTotal] = await this.REQUESTITEMPURCHASEPERMISSIONRepository.findAndCount({
            relations: ['itemTran', 'itemCode', 'itemSubCode', 'itemPurMode', 'itemTran.tranType', 'itemTran.department', 'itemTran.scheme', 'itemTran.funAjency'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });
        return new Pagination<REQUESTITEMPURCHASEPERMISSION[]>({
            data,
            recordsTotal,
        });
    }

    //insert into item permission and attachment
    // NEW balance safety net. NOTE: the screen itself only blocks when its "usable balance" is exactly 0 (and adds up all
    // heads against one sub-head), so this is a stricter, per sub-head check and therefore defaults to LOG ONLY:
    //   sanctioned = ITEM_SANC_COST of that sub-head for the current financial year (Apr-Mar)
    //   spent      = earlier non-rejected requests of the project for that sub-head (actual cost if already entered)
    // BALANCE_CHECK=off | warn (default) | enforce (HTTP 400)
    private async checkItemBalance(data: any) {
        const mode = process.env.BALANCE_CHECK || 'enforce';
        const tranNo = this.parseOptionalInt(data?.TRAN_NO);
        if (mode === 'off' || tranNo === null || !Array.isArray(data?.TravelData)) return;
        try {
            const now = new Date();
            const y = now.getFullYear();
            const fy0 = now.getMonth() > 2 ? y : y - 1;
            const fy = fy0 + '-' + (fy0 + 1);
            const m = this.proposalRepository.manager;
            const asking = new Map<number, number>();
            data.TravelData.forEach(t => {
                const subCode = this.parseOptionalInt(t?.ITEM_SUB_HEAD_CODE);
                if (subCode !== null) {
                    asking.set(subCode, (asking.get(subCode) || 0) + Number(t.ITEM_COST || 0));
                }
            });
            // NEW: sanction rows are stored per PROJECT year ('1' / '2'); the old financial-year lookup ('2026-2027') found nothing, so the check never ran.
            // Project year first, old financial-year lookup as the fallback; only this year's requests count, rejected ones do not.
            const projYear = await currentProjectYear(this.proposalRepository, tranNo);
            const requests = (await this.REQUESTITEMPURCHASEPERMISSIONRepository.find({ where: { TRAN_NO: tranNo } })).filter(r => recordYear(r) === projYear && Number(r.HOD_APPROVAL) !== 2);
            const actuals = (await this.ASACTUALITEMPURCHASERepository.find({ where: { TRAN_NO: tranNo } })).filter(a => recordYear(a) === projYear && Number(a.STATUS_CODE) !== 9);
            for (const [sub, ask] of asking) {
                let rows = (await m.getRepository(TRNPMSPROPOSALPSANCTIONBUDGET).find({ where: { TRAN_NO: tranNo, ITEM_SUB_HEAD_CODE: sub }, order: { CODE: 'ASC' } })).filter(r => recordYear(r) === projYear);
                if (!rows.length) rows = await m.getRepository(TRNPMSPROPOSALPSANCTIONBUDGET).find({ where: { TRAN_NO: tranNo, ITEM_SUB_HEAD_CODE: sub, YEAR: fy } });
                if (!rows.length) continue;
                const sanctioned = Number(rows[rows.length - 1].ITEM_SANC_COST || 0);
                let spent = 0;
                requests.filter(r => Number(r.ITEM_SUB_HEAD_CODE) === sub && r.STATUS_CODE !== 2).forEach(r => {
                    const act = actuals.filter(a => Number(a.ITEM_PURCHASE_PERMISSION_ID) === Number(r.CODE));
                    spent += act.length ? act.reduce((a, x) => a + Number(x.ITEM_COST || 0), 0) : Number(r.ITEM_COST || 0);
                });
                if (spent + ask > sanctioned) {
                    new Logger('BalanceCheck').warn('TRAN_NO ' + tranNo + ' sub-head ' + sub + ': request ' + ask + ' + spent ' + spent + ' > sanctioned ' + sanctioned);
                    if (mode === 'enforce') {
                        throw new BadRequestException('Your have reached your maximum balance limit, your available balance is Rs. ' + Math.max(sanctioned - spent, 0) + '.00');
                    }
                }
            }
        } catch (e) {
            if (e instanceof BadRequestException) throw e;
            new Logger('BalanceCheck').error('item balance check failed (ignored): ' + e);
        }
    }

    async insert(data) {
        await this.checkItemBalance(data);
        const tranNo = this.parseOptionalInt(data?.TRAN_NO);
        if (tranNo === null) {
            throw new BadRequestException('Valid TRAN_NO is required');
        }
        const empCode = this.parseOptionalInt(data?.EMP_CODE);
        const deptCode = this.parseOptionalInt(data?.DEPT_CODE);
        const agencyCode = this.parseOptionalInt(data?.AGENCY_CODE);

        const proposal = await this.proposalRepository.findOne({ where: { TRAN_NO: tranNo } });
        assertProjectYearNotPassed(proposal);

        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((data.TravelData || []).map(async (element) => {
            let item = new REQUESTITEMPURCHASEPERMISSION()
            item['TRAN_NO'] = tranNo
            item['ITEM_TYPE'] = element.ITEM_TYPE
            item['PROJECT_YEAR'] = projectYearOf(proposal) // NEW: year the request is made in
            item['ITEM_HEAD_CODE'] = this.parseOptionalInt(element?.ITEM_HEAD_CODE)
            item['ITEM_HEAD_NAME'] = element.ITEM_HEAD_NAME
            item['ITEM_SUB_HEAD_CODE'] = this.parseOptionalInt(element?.ITEM_SUB_HEAD_CODE)
            item['ITEM_SUB_HEAD_NAME'] = element.ITEM_SUB_HEAD_NAME
            item['ITEM_QTY'] = this.parseOptionalInt(element?.ITEM_QTY)
            item['ITEM_COST'] = element.ITEM_COST
            item['COMMENT'] = element.COMMENT
            item['ITEM_SELECT_MODE_PURCHASE'] = this.parseOptionalInt(element?.ITEM_SELECT_MODE_PURCHASE)
            item['ITEM_SELECT_MODE_PURCHASE_NAME'] = element.ITEM_SELECT_MODE_PURCHASE_NAME
            item['STATUS_CODE'] = 0
            item['CHANNEL_APPROVAL_ALLOCATION'] = 0
            item['HOD_APPROVAL'] = 0
            item['TECHNICALC_USER_CODE'] = 0
            item['USER_NAME'] = data.USER_NAME
            item['EMP_CODE'] = empCode
            let itemPermission = await this.REQUESTITEMPURCHASEPERMISSIONRepository.insert(item)
            // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
            await Promise.all((element.Document || []).map(async (docObj) => {
                for (const [key, value] of Object.entries(docObj || {})) {
                    if (!value) continue;
                    let matches = value.toString().match(/^data:(.+);base64,(.+)$/);
                    let response: any = {};
                    if (!matches || matches.length !== 3) {
                        return null;
                    }

                    if (!fs.existsSync('upload')) {
                        fs.mkdirSync('upload', { recursive: true });
                    }
                    if (!fs.existsSync(`upload/${tranNo}`)) {
                        fs.mkdirSync(`upload/${tranNo}`, { recursive: true });
                    }

                    response.type = matches[1];

                    response.data = Buffer.from(matches[2], 'base64');
                    // const ext = mime.extension(response.type);

                    // base64 encoded data doesn't contain commas
                    let mimeType = value.toString().match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0].split("/");

                    const file_name = uniqueFileId();
                    const file_path: string = `upload/${tranNo}/${file_name}.${mimeType[1]}`;
                    fs.writeFile(file_path, response.data, 'base64', function (err) {
                        if (err) throw err
                    })

                    let document = new REQUESTITEMPURCHASEPERMISSIONATTACH()
                    document['REQ_ITEM_CODE'] = itemPermission['identifiers'][0]['CODE']
                    document['DOC_CODE'] = this.parseOptionalInt(key)
                    document['ATTACH_PATH'] = file_path
                    document['STATUS_CODE'] = 0
                    document['USER_NAME'] = data.USER_NAME

                    await this.REQUESTITEMPURCHASEPERMISSIONATTACHRepository.insert(document)
                }
            }));
        }));

        try {
            if (deptCode !== null && agencyCode !== null) {
                var object = {}
                object['EmpRoleID'] = 7

                let userdata = await this.MSTEMPROLEDEFINERepository.createQueryBuilder('user')
                    .leftJoinAndSelect('user.empRole', 'empRole')
                    .leftJoinAndSelect('user.employeeid', 'employeeid')
                    .where(object)
                    .andWhere("employeeid.DPT_CODE = :code", { code: deptCode })
                    .getOne()

                let funding = await this.MSTFUNDINGAGENCYRepository.findOne({ where: { CODE: agencyCode } })
                let department = await this.MSTCOMMDEPARTMENTRepository.findOne({ where: { CODE: deptCode } })
                const data1 = {
                    object: {
                        "projectName": data.PROJECT_NAME,
                        "fundingAgencyName": funding?.NAME,
                        "piname": data.SHORT_NAME,
                        "deptName": department?.NAME,
                    },
                };
            }
        } catch (e) {
            // notification data construction failure should not fail save
        }
        return { success: true, message: 'Item Purchase Permission submitted successfully' };

        // const filePathName = path.resolve(__dirname, './template/piemail.ejs');
        // const htmlString = fs.readFileSync(filePathName).toString();

        // const ejsData = await ejs.render(htmlString, data1, function (res, req) {
        //     res.render('', data)
        // });


        // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata.employeeid['EMAIL'])
    }

    async update(data) {
        const tranNo = this.parseOptionalInt(data?.TRAN_NO);
        // NEW: records of a closed project year are frozen
        if (tranNo !== null && Array.isArray(data?.TravelData)) {
            const cy = await currentProjectYear(this.proposalRepository, tranNo);
            for (const el of data.TravelData) {
                const c = this.parseOptionalInt(el?.CODE);
                if (c === null) continue;
                const row = await this.REQUESTITEMPURCHASEPERMISSIONRepository.findOne({ where: { CODE: c } });
                if (row) assertYearOpen(recordYear(row), cy);
            }
        }
        if (Array.isArray(data.TravelData)) {
            await Promise.all((data.TravelData).map(async (element) => {
                let item = new REQUESTITEMPURCHASEPERMISSION()
                if (tranNo !== null) {
                    item['TRAN_NO'] = tranNo
                }
                const elemCode = this.parseOptionalInt(element?.CODE);
                if (elemCode !== null) {
                    item['CODE'] = elemCode
                }
                item['ITEM_TYPE'] = element.ITEM_TYPE
                item['ITEM_HEAD_CODE'] = this.parseOptionalInt(element?.ITEM_HEAD_CODE)
                item['ITEM_HEAD_NAME'] = element.ITEM_HEAD_NAME
                item['ITEM_SUB_HEAD_CODE'] = this.parseOptionalInt(element?.ITEM_SUB_HEAD_CODE)
                item['ITEM_SUB_HEAD_NAME'] = element.ITEM_SUB_HEAD_NAME
                item['ITEM_QTY'] = this.parseOptionalInt(element?.ITEM_QTY)
                item['COMMENT'] = element.COMMENT
                item['ITEM_COST'] = element.ITEM_COST
                item['ITEM_SELECT_MODE_PURCHASE'] = this.parseOptionalInt(element?.ITEM_SELECT_MODE_PURCHASE)
                item['ITEM_SELECT_MODE_PURCHASE_NAME'] = element.ITEM_SELECT_MODE_PURCHASE_NAME
                item['STATUS_CODE'] = 0
                item['CHANNEL_APPROVAL_ALLOCATION'] = 0
                item['HOD_APPROVAL'] = 0
                item['TECHNICALC_USER_CODE'] = 0

                let itemPermission = await this.REQUESTITEMPURCHASEPERMISSIONRepository.save(item)
                const reqItemCode = this.parseOptionalInt(itemPermission.CODE ?? element.CODE);
                if (Array.isArray(element.Document) && element.Document.length != 0) {
                    await Promise.all((element.Document).map(async (docElement) => {
                        for (const [key, value] of Object.entries(docElement || {})) {
                            if (!value) continue;
                            let matches = value.toString().match(/^data:(.+);base64,(.+)$/);
                            let response: any = {};
                            if (!matches || matches.length !== 3) {
                                return null;
                            }

                            if (!fs.existsSync('upload')) {
                                fs.mkdirSync('upload', { recursive: true });
                            }
                            if (!fs.existsSync(`upload/${tranNo}`)) {
                                fs.mkdirSync(`upload/${tranNo}`, { recursive: true });
                            }

                            response.type = matches[1];

                            response.data = Buffer.from(matches[2], 'base64');
                            let mimeType = value.toString().match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0].split("/");

                            const file_name = uniqueFileId();
                            const file_path: string = `upload/${tranNo}/${file_name}.${mimeType[1]}`;
                            await fs.promises.writeFile(file_path, response.data);

                            let document = new REQUESTITEMPURCHASEPERMISSIONATTACH()
                            document['REQ_ITEM_CODE'] = reqItemCode
                            document['DOC_CODE'] = this.parseOptionalInt(key)
                            document['ATTACH_PATH'] = file_path
                            document['STATUS_CODE'] = 0
                            document['USER_NAME'] = data.USER_NAME

                            await this.REQUESTITEMPURCHASEPERMISSIONATTACHRepository.save(document)
                        }
                    }));
                }
            }));
        }
    }

    //update technical item
    async updateItemTech(data) {
        console.log("data - >>", data)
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
                // base64 encoded data doesn't contain commas
                let mimeType = value.toString().match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0].split("/");

                const buffer = Buffer.from(matches[2]);
                const file_size = (buffer.length / 1e+6).toString();
                const file_name = uniqueFileId();
                const file_path: string = `upload/${data.TRAN_NO}/${file_name}.${mimeType[1]}`;
                fs.writeFile(file_path, response.data, 'base64', function (err) {
                    if (err) throw err
                })

                let item = new REQUESTITEMPURCHASEPERMISSION()
                item['IS_APPROVED_TECHNICALC'] = data.IS_APPROVED_TECHNICALC
                item['STATUS_DATE'] = data.STATUS_DATE
                item['TECHNICALC_USER_CODE'] = data.TECHNICALC_USER_CODE
                item['TECHNICALC_USER_COMMENT'] = data.TECHNICALC_USER_COMMENT
                item['TECHNICALC_ATTACH_PATH'] = file_path
                let updateData = await this.REQUESTITEMPURCHASEPERMISSIONRepository.update({ TRAN_NO: data.TRAN_NO }, item)
            }

        }));
    }
    //update Hod item
    async updateItemHod(data) {
        const itemCode = this.parseOptionalInt(data.CODE);
        let itemRecord: REQUESTITEMPURCHASEPERMISSION | null = null;
        if (itemCode !== null) {
            itemRecord = await this.REQUESTITEMPURCHASEPERMISSIONRepository.findOne({
                where: { CODE: itemCode }
            });
        }

        // NEW: a request that has already passed the whole approval chain (STATUS_CODE 1) must not be taken back to
        // "pending" by a request-stage HOD approval (it reset STATUS_CODE and CHANNEL_APPROVAL_ALLOCATION to 0 and the
        // request disappeared from the chain / actual-purchase flow). The HOD approves the ACTUAL purchase instead.
        if (itemRecord && Number(itemRecord.STATUS_CODE) === 1) {
            throw new BadRequestException('This request is already fully approved. Please approve the actual purchase (Approve Item Purchase Requests) instead.');
        }
        const tranNo = this.parseOptionalInt(data.TRAN_NO || itemRecord?.TRAN_NO);
        let userdata1 = null;
        if (tranNo !== null) {
            userdata1 = await this.proposalRepository.findOne({
                relations: ['emp', 'department', 'funAjency'],
                where: {
                    TRAN_NO: tranNo
                }
            });
        }

        const agencyCode = data.AGENCY_CODE || userdata1?.AGENCY_CODE;
        let userdata = null;
        if (agencyCode) {
            userdata = await this.MSTEMPROLEDEFINERepository.createQueryBuilder('user')
                .leftJoinAndSelect('user.empRole', 'empRole')
                .leftJoinAndSelect('user.employeeid', 'employeeid')
                .leftJoinAndSelect('employeeid.table', 'table')
                .where({ EmpRoleID: 6 })
                .andWhere("table.CODE = :code", { code: agencyCode })
                .getOne();
        }

        let item = new REQUESTITEMPURCHASEPERMISSION();
        item['HOD_COMMENT'] = data.HOD_COMMENT;
        item['HOD_APPROVAL'] = data.HOD_APPROVAL;
        item['HOD_APPROVAL_DATE'] = data.HOD_APPROVAL_DATE || new Date();
        item['CHANNEL_APPROVAL_ALLOCATION'] = 0;
        const tableEmp = data.DEPARTMENT_ALLOCATED_TABLE || userdata?.employeeid?.['EMP_CODE'];
        if (tableEmp) {
            item['DEPARTMENT_ALLOCATED_TABLE'] = tableEmp;
        }
        if (Number(data.HOD_APPROVAL) === 2) {
            item['STATUS_CODE'] = 2;
        } else {
            item['STATUS_CODE'] = 0;
        }
        if (itemCode !== null) {
            await this.REQUESTITEMPURCHASEPERMISSIONRepository.update({ CODE: itemCode }, item);
        }

        if (userdata1) {
            const data1 = {
                object: {
                    "projectName": userdata1.PROJECT_NAME || '',
                    "fundingAgencyName": userdata1.funAjency ? userdata1.funAjency['NAME'] : '',
                    "piname": userdata1.SHORT_NAME || '',
                    "deptName": userdata1.department ? userdata1.department['NAME'] : '',
                },
            };
        }

        if (data.HOD_APPROVAL == 1) {

            //     const filePathName = path.resolve(__dirname, './template/hodapprovedemail.ejs');
            //     const htmlString = fs.readFileSync(filePathName).toString();

            //     const ejsData = await ejs.render(htmlString, data1, function (res, req) {
            //         res.render('', data1)
            //     });

            //     this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata.employeeid['EMAIL'])

        } else {

            // const filePathName = path.resolve(__dirname, './template/hodrejectedemail.ejs');
            // const htmlString = fs.readFileSync(filePathName).toString();

            // const ejsData = await ejs.render(htmlString, data1, function (res, req) {
            //     res.render('', data1)
            // });

            // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata1.emp['EMAIL'])
        }
    }

    //update channel item
    async updateItem(data) {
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


        let item = new REQUESTITEMPURCHASEPERMISSION()
        item['CHANNEL_APPROVAL_ALLOCATION'] = data.CHANNEL_APPROVAL_ALLOCATION
        item['TABLE_COMMENT'] = data.TABLE_COMMENT
        item['TABLE_NAME'] = data.TABLE_NAME
        item['CHANNEL_APPROVAL_ALLOCATION_DATE'] = date
        item['USER_CODE'] = data.USER_CODE
        if (data.CHANNEL_APPROVAL_ALLOCATION == 2) {
            item['HOD_APPROVAL'] = 0
            item['STATUS_CODE'] = 0
            item['HOD_COMMENT'] = ''
        } else {
            item['STATUS_CODE'] = 0
        }
        let updateData = await this.REQUESTITEMPURCHASEPERMISSIONRepository.update({ CODE: data.CODE }, item)

        const itemCode = this.parseOptionalInt(data.CODE);
        let itemRecord: REQUESTITEMPURCHASEPERMISSION | null = null;
        if (itemCode !== null) {
            itemRecord = await this.REQUESTITEMPURCHASEPERMISSIONRepository.findOne({
                where: { CODE: itemCode }
            });
        }
        const tranNo = this.parseOptionalInt(data.TRAN_NO || itemRecord?.TRAN_NO);
        let proposal = null;
        if (tranNo !== null) {
            proposal = await this.proposalRepository.findOne({
                relations: ['emp', 'department', 'funAjency'],
                where: {
                    TRAN_NO: tranNo
                }
            });
        }

        if (proposal) {
            const data1 = {
                object: {
                    "projectName": proposal.PROJECT_NAME || '',
                    "fundingAgencyName": proposal.funAjency ? proposal.funAjency['NAME'] : '',
                    "piname": proposal.SHORT_NAME || '',
                    "deptName": proposal.department ? proposal.department['NAME'] : '',
                },
            };
        }

        if (data.CHANNEL_APPROVAL_ALLOCATION == 1) {

            // const filePathName = path.resolve(__dirname, './template/tableapprovedemail.ejs');
            // const htmlString = fs.readFileSync(filePathName).toString();

            // const ejsData = await ejs.render(htmlString, data1, function (res, req) {
            //     res.render('', data1)
            // });

            // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata1.employeeid['EMAIL'])

        } else {
            // const filePathName = path.resolve(__dirname, './template/tablerejectedemail.ejs');
            // const htmlString = fs.readFileSync(filePathName).toString();

            // const ejsData = await ejs.render(htmlString, data1, function (res, req) {
            //     res.render('', data1)
            // });

            // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata.employeeid['EMAIL'])

        }
    }


    //insert into TRNITEMPURCHASEPERMISSIONCHANNEL table
    async insertIntoItemChannel(data) {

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

            let newaddData = await this.checkChannelRepository.find({
                where: {
                    TRAN_NO: data.TRAN_NO,
                    TRAN_TYPE_CODE: 14,
                    ITEM_CODE: data.CODE
                }
            })
            if (newaddData.length == 0) {

                let Channel = new CHECKCHANNELPRIORITY();

                Channel['TRAN_NO'] = data.TRAN_NO
                Channel['APPROVED_LAST_PRIORITY'] = data.APPROVED_LAST_PRIORITY
                Channel['TRAN_TYPE_CODE'] = data.TRAN_TYPE_CODE
                Channel['ITEM_CODE'] = data.CODE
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

            let item = new TRNITEMPURCHASEPERMISSIONCHANNEL()
            item['TRAN_NO'] = data.TRAN_NO
            item['ITEM_PURCHASE_PERMISSION_ID'] = data.CODE
            item['EMP_CODE'] = data.EMP_CODE
            item['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
            item['EMP_NAME'] = data.EMP_NAME
            item['CHANN_COMMENT'] = data.CHANN_COMMENT
            item['DATE'] = data.DATE
            item['Priority'] = data.Priority
            item['STATUS_CODE'] = 1
            item['USER_NAME'] = data.USER_NAME
            const add = await this.TRNITEMPURCHASEPERMISSIONCHANNELRepository.insert(item);

            const isFinalApprovalAt9 = Number(data.APPROVED_LAST_PRIORITY) === 9;
            // NEW: fully approved -> pre-create the actual purchase rows from the request (like travel)
            if (isFinalApprovalAt9) { await this.createActualFromRequest(data.CODE, data.TRAN_NO, data.USER_NAME); }
            await this.REQUESTITEMPURCHASEPERMISSIONRepository.createQueryBuilder("item")
                .update(REQUESTITEMPURCHASEPERMISSION)
                .set({
                    STATUS_CODE: isFinalApprovalAt9 ? 1 : 0
                })
                .where("CODE = :CODE", { CODE: data.CODE })
                .execute();

            var object = {}

            let userdata = await this.MSTEMPROLEDEFINERepository.createQueryBuilder('user')
                .leftJoinAndSelect('user.employeeid', 'employeeid')
                .where("user.EmpRoleID = :code", { code: 10 })
                .getOne()

            // const filePathName = path.resolve(__dirname, './template/superintendentapprovedemail.ejs');
            // const htmlString = fs.readFileSync(filePathName).toString();

            // const ejsData = await ejs.render(htmlString, data2, function (res, req) {
            //     res.render('', data2)
            // });
            // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata.employeeid['EMAIL'])

        } else {
            // NEW: a request that is already fully approved cannot be approved again by a higher authority (it used to be re-opened as pending)
            const curReq = await this.REQUESTITEMPURCHASEPERMISSIONRepository.findOne({ where: { CODE: data.CODE } });
            if (curReq && Number(curReq.STATUS_CODE) === 1) {
                throw new BadRequestException('This request is already fully approved.');
            }
            let addData = await this.checkChannelRepository.findOne({
                where: {
                    TRAN_NO: data.TRAN_NO,
                    TRAN_TYPE_CODE: 14,
                    ITEM_CODE: data.CODE
                }
            })

            const isFinalApproval = (addData && addData.APPROVED_LAST_PRIORITY == data.Priority) || data.Priority == 13 || (!addData && data.Priority >= 10);
            if (isFinalApproval) {
                // NEW: fully approved -> pre-create the actual purchase rows from the request (like travel)
                await this.createActualFromRequest(data.CODE, data.TRAN_NO, data.USER_NAME);
                let data1 = await this.REQUESTITEMPURCHASEPERMISSIONRepository.createQueryBuilder("item")
                    .update(REQUESTITEMPURCHASEPERMISSION)
                    .set({
                        STATUS_CODE: 1
                    })
                    .where("CODE = :CODE", { CODE: data.CODE })
                    .execute();

                let item = new TRNITEMPURCHASEPERMISSIONCHANNEL()
                item['TRAN_NO'] = data.TRAN_NO
                item['ITEM_PURCHASE_PERMISSION_ID'] = data.CODE
                item['EMP_CODE'] = data.EMP_CODE
                item['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
                item['EMP_NAME'] = data.EMP_NAME
                item['CHANN_COMMENT'] = data.CHANN_COMMENT
                item['DATE'] = data.DATE
                item['Priority'] = data.Priority
                item['STATUS_CODE'] = 1
                item['USER_NAME'] = data.USER_NAME
                const add = await this.TRNITEMPURCHASEPERMISSIONCHANNELRepository.insert(item);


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
                    //     res.render('', data2)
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
                    //     res.render('', data2)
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
                    //     res.render('', data2)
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
                    //     res.render('', data2)
                    // });

                    // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata1.emp['EMAIL'])

                }

            } else {
                await this.REQUESTITEMPURCHASEPERMISSIONRepository.createQueryBuilder("item")
                    .update(REQUESTITEMPURCHASEPERMISSION)
                    .set({
                        STATUS_CODE: 0
                    })
                    .where("CODE = :CODE", { CODE: data.CODE })
                    .execute();

                let item = new TRNITEMPURCHASEPERMISSIONCHANNEL()
                item['TRAN_NO'] = data.TRAN_NO
                item['ITEM_PURCHASE_PERMISSION_ID'] = data.CODE
                item['EMP_CODE'] = data.EMP_CODE
                item['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
                item['EMP_NAME'] = data.EMP_NAME
                item['CHANN_COMMENT'] = data.CHANN_COMMENT
                item['DATE'] = data.DATE
                item['Priority'] = data.Priority
                item['STATUS_CODE'] = 1
                item['USER_NAME'] = data.USER_NAME
                const add = await this.TRNITEMPURCHASEPERMISSIONCHANNELRepository.insert(item);

                if (data.Priority == 10) {

                    let userdata = await this.MSTEMPROLEDEFINERepository.createQueryBuilder('user')
                        .leftJoinAndSelect('user.employeeid', 'employeeid')
                        .where("user.EmpRoleID = :code", { code: 11 })
                        .getOne()

                    // const filePathName = path.resolve(__dirname, './template/assistantregistrarapprovedemail.ejs');
                    // const htmlString = fs.readFileSync(filePathName).toString();

                    // const ejsData = await ejs.render(htmlString, data2, function (res, req) {
                    //     res.render('', data2)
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
                    //     res.render('', data2)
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
                    //     res.render('', data2)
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
                    //     res.render('', data2)
                    // });

                    // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata1.emp['EMAIL'])

                }
            }
        }



        // let result = await this.docflowRepository.find({
        //     where: {
        //         ROLE_ID: MoreThan(data.role)
        //     }
        // })
        // if (result.length != 0) {
        //     let item = new TRNITEMPURCHASEPERMISSIONCHANNEL()
        //     item['TRAN_NO'] = data.TRAN_NO
        //     item['ITEM_PURCHASE_PERMISSION_ID'] = data.CODE
        //     item['EMP_CODE'] = data.EMP_CODE
        //     item['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
        //     item['EMP_NAME'] = data.EMP_NAME
        //     item['CHANN_COMMENT'] = data.CHANN_COMMENT
        //     item['DATE'] = data.DATE
        //     item['Priority'] = data.Priority
        //     item['STATUS_CODE'] = 1
        //     item['USER_NAME'] = data.USER_NAME
        //     const add = await this.TRNITEMPURCHASEPERMISSIONCHANNELRepository.insert(item);
        // } else {
        //     let data1 = await this.REQUESTITEMPURCHASEPERMISSIONRepository.createQueryBuilder("item")
        //         .update(REQUESTITEMPURCHASEPERMISSION)
        //         .set({
        //             STATUS_CODE: 1
        //         })
        //         .where("TRAN_NO = :TRAN_NO", { TRAN_NO: data.TRAN_NO })
        //         .execute();
        //     let item = new TRNITEMPURCHASEPERMISSIONCHANNEL()
        //     item['TRAN_NO'] = data.TRAN_NO
        //     item['ITEM_PURCHASE_PERMISSION_ID'] = data.CODE
        //     item['EMP_CODE'] = data.EMP_CODE
        //     item['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
        //     item['EMP_NAME'] = data.EMP_NAME
        //     item['CHANN_COMMENT'] = data.CHANN_COMMENT
        //     item['DATE'] = data.DATE
        //     item['Priority'] = data.Priority
        //     item['STATUS_CODE'] = 1
        //     item['USER_NAME'] = data.USER_NAME
        //     const add = await this.TRNITEMPURCHASEPERMISSIONCHANNELRepository.insert(item);
        // }
        return data;
    }


    async insertIntoItemChannel1(data) {
        let result = await this.docflowRepository.find({
            where: {
                ROLE_ID: MoreThan(data.role)
            }
        })
        const isPriority9 = Number(data.Priority) === 9 || Number(data.role) === 9;
        let item = new TRNITEMPURCHASEPERMISSIONCHANNEL()
        item['TRAN_NO'] = data.TRAN_NO
        item['ITEM_PURCHASE_PERMISSION_ID'] = data.CODE
        item['EMP_CODE'] = data.EMP_CODE
        item['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
        item['EMP_NAME'] = data.EMP_NAME
        item['DATE'] = data.DATE
        item['Priority'] = data.Priority
        item['STATUS_CODE'] = 2
        item['USER_NAME'] = data.USER_NAME
        item['CHANN_COMMENT'] = data.CHANN_COMMENT
        await this.TRNITEMPURCHASEPERMISSIONCHANNELRepository.insert(item);

        if (isPriority9) {
            await this.REQUESTITEMPURCHASEPERMISSIONRepository.createQueryBuilder("item")
                .update(REQUESTITEMPURCHASEPERMISSION)
                .set({
                    STATUS_CODE: 2,
                    CHANNEL_APPROVAL_ALLOCATION: 2,
                    CHANNEL_APPROVAL_ALLOCATION_DATE: new Date()
                })
                .where("CODE = :CODE", { CODE: data.CODE })
                .execute();
        } else {
            await this.REQUESTITEMPURCHASEPERMISSIONRepository.createQueryBuilder("item")
                .update(REQUESTITEMPURCHASEPERMISSION)
                .set({
                    STATUS_CODE: 2
                })
                .where("CODE = :CODE", { CODE: data.CODE })
                .execute();
        }
        return data;
    }

    async getDataByTranNo(TRAN_NO) {
        const tranNo = this.parseOptionalInt(TRAN_NO);
        if (tranNo === null) {
            return [];
        }
        let data = await this.REQUESTITEMPURCHASEPERMISSIONRepository.find({
            where: { TRAN_NO: tranNo },
            relations: ['itemTran', 'itemCode', 'itemSubCode', 'itemPurMode', 'itemTran.tranType', 'itemTran.department', 'itemTran.scheme', 'itemTran.funAjency'],
        });
        return data;
    }


    //insert into actual item purchase with attachment
    // async insertItemPurchase(data) {
    //     data.TravelData.forEach(async (element) => {
    //         let item = new ASACTUALITEMPURCHASE()
    //         item['TRAN_NO'] = Number(data.TRAN_NO)
    //         // item['DATE'] = element.DATE
    //         item['ITEM_PURCHASE_PERMISSION_ID'] = element.CODE
    //         item['ITEM_TYPE'] = element.ITEM_TYPE
    //         item['ITEM_HEAD_CODE'] = element.ITEM_HEAD_CODE
    //         item['ITEM_HEAD_NAME'] = element.ITEM_HEAD_NAME
    //         item['ITEM_SUB_HEAD_CODE'] = element.ITEM_SUB_HEAD_CODE
    //         item['ITEM_SUB_HEAD_NAME'] = element.ITEM_SUB_HEAD_NAME
    //         item['ITEM_SELECT_MODE_PURCHASE'] = element.ITEM_SELECT_MODE_PURCHASE
    //         item['ITEM_SELECT_MODE_PURCHASE_NAME'] = element.ITEM_SELECT_MODE_PURCHASE_NAME
    //         item['ITEM_QTY'] = element.ITEM_QTY
    //         item['ITEM_COST'] = element.ITEM_COST
    //         item['COMMENT'] = element.COMMENT
    //         item['STATUS_CODE'] = 0
    //         item['USER_NAME'] = data.USER_NAME
    //         let itemPurchase = await this.ASACTUALITEMPURCHASERepository.insert(item)
    //         element.Document.forEach(async (element) => {
    //             console.log("Inside Document Loop");

    //             for (const [key, value] of Object.entries(element)) {
    //                 let matches = value.toString().match(/^data:(.+);base64,(.+)$/);
    //                 let response: any = {};
    //                 if (!matches || matches.length !== 3) {
    //                     return null;
    //                 }

    //                 if (!fs.existsSync('upload')) {
    //                     fs.mkdirSync('upload', { recursive: true });
    //                 }
    //                 if (!fs.existsSync(`upload/${data.TRAN_NO}`)) {
    //                     fs.mkdirSync(`upload/${data.TRAN_NO}`, { recursive: true });
    //                 }

    //                 response.type = matches[1];

    //                 response.data = Buffer.from(matches[2], 'base64');
    //                 // const ext = mime.extension(response.type);

    //                 // base64 encoded data doesn't contain commas
    //                 let mimeType = value.toString().match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0].split("/");

    //                 const buffer = Buffer.from(matches[2]);
    //                 const file_size = (buffer.length / 1e+6).toString();
    //                 const file_name = uniqueFileId();
    //                 const file_path: string = `upload/${data.TRAN_NO}/${file_name}.${mimeType[1]}`;
    //                 console.log("file path", file_path)
    //                 // fs.writeFile(file_path, response.data, 'base64', function (err) {
    //                 //     if (err) throw err
    //                 // })

    //                 try {
    //                     await fs.promises.writeFile(file_path, response.data);
    //                     await fs.promises.writeFile(file_path, response.data);

    //                     console.log(fs.existsSync(file_path));
    //                     console.log("FILE SAVED SUCCESSFULLY");
    //                     console.log(file_path);

    //                 } catch (err) {
    //                     console.log("FILE SAVE ERROR", err);
    //                 }
    //                 console.log("Current Working Dir =", process.cwd());
    //                 let document = new ASACTUALITEMPURCHASEATTACH()
    //                 document['TRAN_NO'] = data.TRAN_NO
    //                 document['DOC_CODE'] = Number(key)
    //                 document['ATTACH_PATH'] = file_path
    //                 document['STATUS_CODE'] = 0
    //                 document['USER_NAME'] = data.USER_NAME

    //                 const doc = await this.ASACTUALITEMPURCHASEATTACHRepository.insert(document)
    //             }
    //         });
    //     });
    // }


    // NEW (same idea as travel): when an item purchase request is fully approved, create the "actual purchase" rows from the
    // request so the PI sees them pre-filled and only corrects the actual cost. Rows are drafts (STATUS_CODE 9, IS_APPROVED_FINANCE 0)
    // until the PI submits (insertItemPurchase turns them into STATUS_CODE 0). Safe to call twice: does nothing if rows exist.
    // A failure here is only logged - the approval itself must not fail; the PI can still enter the actual purchase by hand.
    private async createActualFromRequest(requestCode: any, tranNoRaw: any, userName: any) {
        try {
            const code = this.parseOptionalInt(requestCode);
            if (code === null) return;
            const req = await this.REQUESTITEMPURCHASEPERMISSIONRepository.findOne({ where: { CODE: code } });
            if (!req) return;
            const exists = await this.ASACTUALITEMPURCHASERepository.count({ where: { ITEM_PURCHASE_PERMISSION_ID: code } });
            if (exists) return;
            const actual = new ASACTUALITEMPURCHASE();
            actual['TRAN_NO'] = this.parseOptionalInt(tranNoRaw) ?? req.TRAN_NO;
            actual['ITEM_PURCHASE_PERMISSION_ID'] = code;
            actual['ITEM_TYPE'] = req.ITEM_TYPE;
            actual['ITEM_HEAD_CODE'] = req.ITEM_HEAD_CODE;
            actual['ITEM_HEAD_NAME'] = req.ITEM_HEAD_NAME;
            actual['ITEM_SUB_HEAD_CODE'] = req.ITEM_SUB_HEAD_CODE;
            actual['ITEM_SUB_HEAD_NAME'] = req.ITEM_SUB_HEAD_NAME;
            actual['ITEM_SELECT_MODE_PURCHASE'] = req.ITEM_SELECT_MODE_PURCHASE;
            actual['ITEM_SELECT_MODE_PURCHASE_NAME'] = req.ITEM_SELECT_MODE_PURCHASE_NAME;
            actual['ITEM_QTY'] = req.ITEM_QTY;
            actual['ITEM_COST'] = req.ITEM_COST;
            actual['COMMENT'] = req.COMMENT;
            actual['IS_APPROVED_FINANCE'] = 0; // pending pgbills123 (Finance) approval
            actual['STATUS_CODE'] = 9;         // draft: not yet submitted by the PI
            actual['PROJECT_YEAR'] = recordYear(req); // NEW: same project year as the request
            actual['USER_NAME'] = userName || req['USER_NAME'];
            await this.ASACTUALITEMPURCHASERepository.insert(actual);
        } catch (e) {
            new Logger('ItemPurchase').error('auto-create of actual purchase failed (ignored, PI can enter it by hand): ' + e);
        }
    }

    // NEW: the grid sends every row of the screen. A row that already exists as an actual purchase is either loaded from the
    // database (has ITEM_PURCHASE_PERMISSION_ID, its own CODE) or an edited one (has id = actual row code). Only rows that really
    // belong to this project and permission count as existing; everything else is a new row (inserted as before).
    private async findExistingActual(el: any, tranNo: number, permissionId: number | null) {
        const hasPerm = el?.ITEM_PURCHASE_PERMISSION_ID !== undefined && el?.ITEM_PURCHASE_PERMISSION_ID !== null && el?.ITEM_PURCHASE_PERMISSION_ID !== '';
        const rowCode = hasPerm ? this.parseOptionalInt(el?.CODE) : this.parseOptionalInt(el?.id);
        if (rowCode === null || permissionId === null) return null;
        return await this.ASACTUALITEMPURCHASERepository.findOne({
            where: { CODE: rowCode, TRAN_NO: tranNo, ITEM_PURCHASE_PERMISSION_ID: permissionId }
        });
    }

    // NEW: the PI grid adds a NEW row (no actual row code) while the auto-created draft (STATUS_CODE 9) of the same permission already
    // exists. That used to create a second row and leave the draft behind (the HOD then saw 2-3 rows for one request). The first new
    // row of a submission now fills the draft instead.
    private async findDraftActual(tranNo: number, permissionId: number | null, usedCodes: number[]) {
        if (permissionId === null) return null;
        const drafts = await this.ASACTUALITEMPURCHASERepository.find({
            where: { TRAN_NO: tranNo, ITEM_PURCHASE_PERMISSION_ID: permissionId, STATUS_CODE: 9 }, order: { CODE: 'ASC' }
        });
        return drafts.find(d => !usedCodes.includes(d.CODE)) || null;
    }

    async insertItemPurchase(data) {
        const tranNo = this.parseOptionalInt(data?.TRAN_NO);
        if (tranNo === null) {
            throw new BadRequestException('Valid TRAN_NO is required');
        }
        // NEW (duplicate guard): the same actual purchase (same project, permission, cost, quantity and comment) was accepted twice
        // when the button was pressed twice / the request was repeated. A different purchase under the same permission is still allowed.
        for (const el of (data.TravelData || [])) {
            // NEW: rows that already exist (e.g. auto-created at final approval) are updated below, not duplicate-checked
            if (await this.findExistingActual(el, tranNo, this.parseOptionalInt(data?.CODE))) continue;
            if (await this.findDraftActual(tranNo, this.parseOptionalInt(data?.CODE), [])) continue; // NEW: a draft will be filled
            const whereClause: any = {
                TRAN_NO: tranNo,
                ITEM_PURCHASE_PERMISSION_ID: this.parseOptionalInt(el?.CODE),
                ITEM_COST: el?.ITEM_COST,
                COMMENT: el?.COMMENT
            };
            const elQty = this.parseOptionalInt(el?.ITEM_QTY);
            if (elQty !== null) {
                whereClause.ITEM_QTY = elQty;
            }
            const same = await this.ASACTUALITEMPURCHASERepository.find({ where: whereClause });
            if (same.length) {
                throw new BadRequestException('This actual purchase is already entered (same permission, quantity, cost and comment). Please check the list before entering it again.');
            }
        }

        const usedDrafts: number[] = [];
        for (const travel of (data.TravelData || [])) {

            const item = new ASACTUALITEMPURCHASE();

            item['TRAN_NO'] = tranNo;
            item['ITEM_PURCHASE_PERMISSION_ID'] = this.parseOptionalInt(travel?.CODE);
            item['ITEM_TYPE'] = travel.ITEM_TYPE;
            item['ITEM_HEAD_CODE'] = this.parseOptionalInt(travel?.ITEM_HEAD_CODE);
            item['ITEM_HEAD_NAME'] = travel.ITEM_HEAD_NAME;
            item['ITEM_SUB_HEAD_CODE'] = this.parseOptionalInt(travel?.ITEM_SUB_HEAD_CODE);
            item['ITEM_SUB_HEAD_NAME'] = travel.ITEM_SUB_HEAD_NAME;
            item['ITEM_SELECT_MODE_PURCHASE'] = this.parseOptionalInt(travel?.ITEM_SELECT_MODE_PURCHASE);
            item['ITEM_SELECT_MODE_PURCHASE_NAME'] = travel.ITEM_SELECT_MODE_PURCHASE_NAME;
            item['ITEM_QTY'] = this.parseOptionalInt(travel?.ITEM_QTY);
            item['ITEM_COST'] = travel.ITEM_COST;
            item['COMMENT'] = travel.COMMENT;
            item['STATUS_CODE'] = 0;
            item['USER_NAME'] = data.USER_NAME;
            item['PROJECT_YEAR'] = await currentProjectYear(this.proposalRepository, tranNo); // NEW

            // OLD: await this.ASACTUALITEMPURCHASERepository.insert(item);
            // NEW: update the existing (auto-created) row instead of inserting a duplicate; STATUS_CODE 0 = submitted by the PI
            let existingActual = await this.findExistingActual(travel, tranNo, this.parseOptionalInt(data?.CODE));
            // NEW: no row of its own -> fill the draft of this permission (if any)
            if (!existingActual) {
                existingActual = await this.findDraftActual(tranNo, this.parseOptionalInt(data?.CODE), usedDrafts);
                if (existingActual) usedDrafts.push(existingActual.CODE);
            }
            // NEW: an actual purchase that Finance already approved is never changed, and a row of a closed project year is frozen
            if (existingActual && Number(existingActual.IS_APPROVED_FINANCE) === 1) { continue; }
            if (existingActual) { assertYearOpen(recordYear(existingActual), await currentProjectYear(this.proposalRepository, tranNo)); }
            if (existingActual) {
                await this.ASACTUALITEMPURCHASERepository.update({ CODE: existingActual.CODE }, {
                    ITEM_TYPE: item['ITEM_TYPE'],
                    ITEM_HEAD_CODE: item['ITEM_HEAD_CODE'],
                    ITEM_HEAD_NAME: item['ITEM_HEAD_NAME'],
                    ITEM_SUB_HEAD_CODE: item['ITEM_SUB_HEAD_CODE'],
                    ITEM_SUB_HEAD_NAME: item['ITEM_SUB_HEAD_NAME'],
                    ITEM_SELECT_MODE_PURCHASE: item['ITEM_SELECT_MODE_PURCHASE'],
                    ITEM_SELECT_MODE_PURCHASE_NAME: item['ITEM_SELECT_MODE_PURCHASE_NAME'],
                    ITEM_QTY: item['ITEM_QTY'],
                    ITEM_COST: item['ITEM_COST'],
                    COMMENT: item['COMMENT'],
                    STATUS_CODE: 0,
                    // NEW: a corrected / re-submitted purchase goes through HOD and Finance again (it kept HOD_APPROVAL 1 and the Finance
                    // rejection (2), so Finance could approve it without the HOD having seen the corrected bill)
                    HOD_APPROVAL: 0,
                    IS_APPROVED_FINANCE: 0,
                    USER_NAME: item['USER_NAME'],
                } as any);
            } else {
                await this.ASACTUALITEMPURCHASERepository.insert(item);
            }

            if (travel.Document && travel.Document.length > 0) {

                for (const docElement of travel.Document) {

                    for (const [key, value] of Object.entries(docElement || {})) {
                        if (!value) continue;

                        const matches = value.toString().match(/^data:(.+);base64,(.+)$/);

                        if (!matches || matches.length !== 3) {
                            continue;
                        }

                        if (!fs.existsSync('upload')) {
                            fs.mkdirSync('upload', { recursive: true });
                        }

                        if (!fs.existsSync(`upload/${tranNo}`)) {
                            fs.mkdirSync(`upload/${tranNo}`, { recursive: true });
                        }

                        const response: any = {};
                        response.type = matches[1];
                        response.data = Buffer.from(matches[2], 'base64');

                        const mimeType = value
                            .toString()
                            .match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0]
                            .split('/');

                        const fileName = uniqueFileId();
                        const filePath = `upload/${tranNo}/${fileName}.${mimeType[1]}`;

                        try {

                            await fs.promises.writeFile(
                                filePath,
                                response.data
                            );

                        } catch (err) {

                            continue;
                        }

                        const document = new ASACTUALITEMPURCHASEATTACH();

                        document['TRAN_NO'] = tranNo;
                        document['DOC_CODE'] = this.parseOptionalInt(key);
                        document['ATTACH_PATH'] = filePath;
                        document['STATUS_CODE'] = 0;
                        document['USER_NAME'] = data.USER_NAME;

                        await this.ASACTUALITEMPURCHASEATTACHRepository.insert(document);
                    }
                }
            }
        }

        return true;
    }

    async updateActualItemPurchase(data) {
        let item = new ASACTUALITEMPURCHASE()
        item['IS_APPROVED_FINANCE'] = data.IS_APPROVED_FINANCE
        item['USER_CODE'] = data.USER_CODE
        item['STATUS_DATE'] = data.STATUS_DATE
        item['FINANCE_USER_COMMENT'] = data.FINANCE_USER_COMMENT
        let updateItem = await this.ASACTUALITEMPURCHASERepository.update({ TRAN_NO: data.TRAN_NO }, item)
        return item
    }

    async approveFinance(data) {
        let date = new Date()

        let data1 = await this.ASACTUALITEMPURCHASERepository.createQueryBuilder("proposal")
            .update(ASACTUALITEMPURCHASE)
            .set({
                IS_APPROVED_FINANCE: 1,
                STATUS_DATE: date,
                USER_CODE: data.USER_CODE,
                FINANCE_USER_COMMENT: data.FINANCE_USER_COMMENT

            })
            // OLD: .where("ITEM_PURCHASE_PERMISSION_ID = :ITEM_PURCHASE_PERMISSION_ID", { ITEM_PURCHASE_PERMISSION_ID: data.CODE })
            // NEW: rows still in draft (STATUS_CODE 9 = PI has not submitted the actual purchase yet) cannot be approved
            // NEW: finance can approve only after the HOD approved the actual purchase (HOD_APPROVAL = 1)
            .where("ITEM_PURCHASE_PERMISSION_ID = :ITEM_PURCHASE_PERMISSION_ID AND (STATUS_CODE IS NULL OR STATUS_CODE <> 9) AND HOD_APPROVAL = 1", { ITEM_PURCHASE_PERMISSION_ID: data.CODE })
            .execute();
        // NEW: nothing matched -> the screen used to say "approved" although no actual purchase was approved
        // OLD: if (!data1.affected) { throw new BadRequestException('No actual purchase was found for permission ' + data.CODE + ', so nothing was approved'); }
        if (!data1.affected) { throw new BadRequestException('The HOD has not approved the actual purchase (or the PI has not submitted it) for permission ' + data.CODE + ' yet, so nothing was approved'); }
        return;
    }


    async getasactualitempurchaseAttach() {
        const data = await this.ASACTUALITEMPURCHASEATTACHRepository
            .createQueryBuilder('A')
            .select([
                'A.TRAN_NO AS TRAN_NO',
                'A.ATTACH_PATH AS ATTACH_PATH'
            ])
            .where('A.STATUS_CODE = :statusCode', {
                statusCode: 0,
            })
            .getRawMany();

        return data;
    }

    async rejectFinance(data) {
        let date = new Date()

        let data1 = await this.ASACTUALITEMPURCHASERepository.createQueryBuilder("proposal")
            .update(ASACTUALITEMPURCHASE)
            .set({
                IS_APPROVED_FINANCE: 2,
                STATUS_DATE: date,
                USER_CODE: data.USER_CODE,
                FINANCE_USER_COMMENT: data.FINANCE_USER_COMMENT

            })
            .where("ITEM_PURCHASE_PERMISSION_ID = :ITEM_PURCHASE_PERMISSION_ID AND HOD_APPROVAL = 1 AND (STATUS_CODE IS NULL OR STATUS_CODE <> 9)", { ITEM_PURCHASE_PERMISSION_ID: data.CODE })
            .execute();
        if (!data1.affected) { throw new BadRequestException('The HOD has not approved the actual purchase for permission ' + data.CODE + ' yet, so nothing was rejected'); }
        return;
    }


    async approveASHOD(data) {

        let data1 = await this.ASACTUALITEMPURCHASERepository.createQueryBuilder("proposal")
            .update(ASACTUALITEMPURCHASE)
            .set({
                HOD_APPROVAL: data.HOD_APPROVAL,
                HOD_COMMENT: data.HOD_COMMENT,

            })
            // OLD: .where("ITEM_PURCHASE_PERMISSION_ID = :ITEM_PURCHASE_PERMISSION_ID", { ITEM_PURCHASE_PERMISSION_ID: data.CODE })
            // NEW: draft rows (STATUS_CODE 9 = PI has not submitted the actual purchase yet) cannot be approved by HOD
            .where("ITEM_PURCHASE_PERMISSION_ID = :ITEM_PURCHASE_PERMISSION_ID AND (STATUS_CODE IS NULL OR STATUS_CODE <> 9)", { ITEM_PURCHASE_PERMISSION_ID: data.CODE })
            .execute();
        // NEW: nothing updated -> the screen used to say "approved" although nothing was approved
        if (!data1.affected) { throw new BadRequestException('The PI has not submitted the actual purchase and bills for permission ' + data.CODE + ' yet, so nothing was approved'); }
        return;
    }


    async getItemdata(TRAN_NO) {
        const code = this.parseOptionalInt(TRAN_NO);
        if (code === null) {
            return [];
        }
        let data = await this.REQUESTITEMPURCHASEPERMISSIONRepository.createQueryBuilder("item")
            .leftJoinAndSelect("item.itemTran", "itemTran")
            .leftJoinAndSelect("item.itemAttachTran", "itemAttachTran")
            .leftJoinAndSelect("item.ItemPermission", "ItemPermission")
            .innerJoinAndSelect("itemTran.tranType", "tranType")
            .innerJoinAndSelect("itemTran.department", "department")
            .innerJoinAndSelect("itemTran.scheme", "scheme")
            .innerJoinAndSelect("itemTran.funAjency", "funAjency")
            .where({ 'CODE': code })
            .getMany()

        return data;

    }

    async getChannelApproveData(ITEM_PURCHASE_PERMISSION_ID) {
        const id = this.parseOptionalInt(ITEM_PURCHASE_PERMISSION_ID);
        if (id === null) {
            return [];
        }
        let data = await this.TRNITEMPURCHASEPERMISSIONCHANNELRepository.find({ where: { ITEM_PURCHASE_PERMISSION_ID: id } });
        return data
    }

    async edit(TRAN_NO): Promise<REQUESTITEMPURCHASEPERMISSION[]> {
        const tranNo = this.parseOptionalInt(TRAN_NO?.TRAN_NO ?? TRAN_NO);
        if (tranNo === null) {
            return [];
        }
        return await this.REQUESTITEMPURCHASEPERMISSIONRepository.find({ where: { TRAN_NO: tranNo } });
    }

    async editasactual(TRAN_NO): Promise<ASACTUALITEMPURCHASE[]> {
        const tranNo = this.parseOptionalInt(TRAN_NO?.TRAN_NO ?? TRAN_NO);
        if (tranNo === null) {
            return [];
        }
        return await this.ASACTUALITEMPURCHASERepository.find({ where: { TRAN_NO: tranNo } });
    }

    //status code 0 with emp code datatable api
    async statusCodetwoDataEmpCode(options: PaginationOptionsInterface,): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION[]>> {
        const empCode = this.parseOptionalInt(options.filterData);
        if (empCode === null) {
            return new Pagination<REQUESTITEMPURCHASEPERMISSION[]>({ data: [], recordsTotal: 0 });
        }
        var object = {}
        // object['STATUS_CODE'] = 0
        object['STATUS_CODE'] = 2
        object['EMP_CODE'] = empCode
        object['HOD_APPROVAL'] = 2
        const [data, recordsTotal] = await this.REQUESTITEMPURCHASEPERMISSIONRepository.findAndCount({
            relations: ['itemTran', 'itemCode', 'itemSubCode', 'itemPurMode', 'itemTran.tranType', 'itemTran.department', 'itemTran.scheme', 'itemTran.funAjency'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });
        return new Pagination<REQUESTITEMPURCHASEPERMISSION[]>({
            data,
            recordsTotal,
        });
    }

    // //status code 2 with emp code datatable api
    // async statusCodeTwoDataEmpCode(options: PaginationOptionsInterface,): Promise<Pagination<REQUESTITEMPURCHASEPERMISSION[]>> {
    //     var object = {}
    //     object['STATUS_CODE'] = 2
    //     object['EMP_CODE'] = options.filterData
    //     const [data, recordsTotal] = await this.REQUESTITEMPURCHASEPERMISSIONRepository.findAndCount({
    //         relations: ['itemTran', 'itemCode', 'itemSubCode', 'itemPurMode', 'itemTran.tranType', 'itemTran.department', 'itemTran.scheme', 'itemTran.funAjency'],
    //         take: options.limit,
    //         skip: options.page,
    //         where: object,
    //         order: { CODE: 'DESC' }
    //     });
    //     return new Pagination<REQUESTITEMPURCHASEPERMISSION[]>({
    //         data,
    //         recordsTotal,
    //     });
    // }

}
