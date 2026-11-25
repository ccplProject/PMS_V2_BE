import { uniqueFileId } from '../../common/unique-file-id';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { TRNPMSPROPOSALPSANCTIONBUDGET } from 'src/entity/TRNPMSPROPOSALPSANCTIONBUDGET.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThan, Repository } from 'typeorm';
import { assertProjectYearNotPassed } from 'src/utility/project-lock.util';
import { MSTFELLOW } from '../../entity/MSTFELLOW.entity';
import { MSTDOCUMENT_FLOW_MASTER } from '../../entity/MSTDOCUMENT_FLOW_MASTER.entity';
import { TRNFELLOWPERMISSIONCHANNEL } from '../../entity/TRNFELLOWPERMISSIONCHANNEL.entity';
import { FELLOWRESIGNATION } from '../../entity/FELLOWRESIGNATION.entity';
import { FELLOWPAYMENTI } from '../../entity/FELLOWPAYMENTI.entity';
import { FELLOWPAYMENT } from '../../entity/FELLOWPAYMENT.entity';
import * as fs from 'fs';
import mime from 'mime';
import { PaginationOptionsInterface } from 'src/pagination/pagination.option.interface';
import { Pagination } from './pagination/pagination';
import { FELLOWPAYMENTALLOWANCE } from 'src/entity/FELLOWPAYMENTALLOWANCE.entity';
import { MSTFELLOWI } from '../../entity/MSTFELLOWI.entity'
import { FELLOWPAYMENTLEAVE } from 'src/entity/FELLOWPAYMENTLEAVE.entity';
import { Pagination1 } from './paymentpagination/pagination';
import { CHECKCHANNELPRIORITY } from 'src/entity/CHECKCHANNELPRIORITY.entity';
import { Pagination2 } from './paginationres/pagination';
@Injectable()
export class FellowService {
    constructor(@InjectRepository(MSTFELLOW) private readonly _mstfellow: Repository<MSTFELLOW>,
        @InjectRepository(MSTDOCUMENT_FLOW_MASTER) private readonly docflowRepository: Repository<MSTDOCUMENT_FLOW_MASTER>,
        @InjectRepository(FELLOWRESIGNATION) private readonly _fellowResign: Repository<FELLOWRESIGNATION>,
        @InjectRepository(FELLOWPAYMENTI) private readonly FELLOWPAYMENTIRepository: Repository<FELLOWPAYMENTI>,
        @InjectRepository(MSTFELLOWI) private readonly MSTFELLOWIRepository: Repository<MSTFELLOWI>,
        @InjectRepository(FELLOWPAYMENTALLOWANCE) private readonly FELLOWPAYMENTALLOWANCERepository: Repository<FELLOWPAYMENTALLOWANCE>,
        @InjectRepository(FELLOWPAYMENT) private readonly FELLOWPAYMENTRepository: Repository<FELLOWPAYMENT>,
        @InjectRepository(TRNFELLOWPERMISSIONCHANNEL) private readonly _TRNFELLOWPERMISSIONCHANNEL: Repository<TRNFELLOWPERMISSIONCHANNEL>,
        @InjectRepository(FELLOWPAYMENTLEAVE) private readonly FELLOWPAYMENTLEAVERepository: Repository<FELLOWPAYMENTLEAVE>,
        @InjectRepository(CHECKCHANNELPRIORITY) private readonly checkChannelRepository: Repository<CHECKCHANNELPRIORITY>,
    ) { }

    async insert(data) {
        if (data && data.TRAN_NO) {
            const proposals = await this._TRNFELLOWPERMISSIONCHANNEL.manager.query(`SELECT * FROM trnpmsproposal WHERE "TRAN_NO" = $1`, [data.TRAN_NO]);
            if (proposals && proposals.length > 0) {
                assertProjectYearNotPassed(proposals[0]);
            }
        }
        //Insert MSTFELLOW table data
        var mstfellow = new MSTFELLOW();
        mstfellow['NAME'] = data.NAME;
        mstfellow['JOINING_DATE'] = data.JOINING_DATE;
        mstfellow['END_DATE'] = data.END_DATE;
        mstfellow['FELLOWSHIP'] = data.FELLOWSHIP;
        mstfellow['PROJECT_OWNER_ID'] = data.PROJECT_OWNER_ID;
        mstfellow['STATUS_CODE'] = 0;
        mstfellow['CHANNEL_APPROVAL_ALLOCATION'] = 0;
        mstfellow['DEPARTMENT_TABLE_ALLOCATION_STATUS'] = 0;
        mstfellow['HOD_APPROVAL'] = 0;
        mstfellow['TRAN_NO'] = data.TRAN_NO;
        mstfellow['USER_NAME'] = data.USER_NAME
        mstfellow['EMP_CODE'] = data.EMP_CODE
        mstfellow['EMAIL'] = data.EMAIL
        mstfellow['CONTACT'] = data.CONTACT

        let result = await this._mstfellow.save(mstfellow);

        if (result) {
            let code = result.CODE;
            //Image upload in upload folder
            // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
            await Promise.all((data.File).map(async (element) => {
                for (const [key, value] of Object.entries(element)) {

                    let matches = value.toString().match(/^data:(.+);base64,(.+)$/);
                    let response: any = {};
                    if (!matches || matches.length !== 3) {
                        return null;
                    }

                    if (!fs.existsSync('upload')) {
                        fs.mkdirSync('upload', { recursive: true });
                    }
                    if (!fs.existsSync(`upload/${result.TRAN_NO}`)) {
                        fs.mkdirSync(`upload/${result.TRAN_NO}`, { recursive: true });
                    }

                    response.type = matches[1];

                    response.data = Buffer.from(matches[2], 'base64');
                    // const ext = mime.extension(response.type);

                    // base64 encoded data doesn't contain commas
                    let mimeType = value.toString().match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0].split("/");

                    const buffer = Buffer.from(matches[2]);
                    const file_size = (buffer.length / 1e+6).toString();
                    const file_name = uniqueFileId();
                    const file_path: string = `upload/${result.TRAN_NO}/${result.TRAN_NO}_${result.CODE}_resume.${mimeType[1]}`;
                    fs.writeFile(file_path, response.data, 'base64', function (err) {
                        if (err) throw err
                    })

                    //update file path
                    let result1 = await this._mstfellow.update(result.CODE, { 'ATTACHMENT': file_path });

                }
            }));
            // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
            await Promise.all((data.File1).map(async (element) => {
                for (const [key, value] of Object.entries(element)) {

                    let matches = value.toString().match(/^data:(.+);base64,(.+)$/);
                    let response: any = {};
                    if (!matches || matches.length !== 3) {
                        return null;
                    }

                    if (!fs.existsSync('upload')) {
                        fs.mkdirSync('upload', { recursive: true });
                    }
                    if (!fs.existsSync(`upload/${result.TRAN_NO}`)) {
                        fs.mkdirSync(`upload/${result.TRAN_NO}`, { recursive: true });
                    }

                    response.type = matches[1];

                    response.data = Buffer.from(matches[2], 'base64');
                    // const ext = mime.extension(response.type);

                    // base64 encoded data doesn't contain commas
                    let mimeType = value.toString().match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0].split("/");

                    const buffer = Buffer.from(matches[2]);
                    const file_size = (buffer.length / 1e+6).toString();
                    const file_name = uniqueFileId();
                    const file_path: string = `upload/${result.TRAN_NO}/${result.TRAN_NO}_${result.CODE}_nohostelcert.${mimeType[1]}`;
                    fs.writeFile(file_path, response.data, 'base64', function (err) {
                        if (err) throw err
                    })

                    //update file path
                    let result1 = await this._mstfellow.update(result.CODE, { 'CERTIFICATE': file_path });

                }
            }));

            //insert Allowance related data
            // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
            await Promise.all((data.Allownce).map(async element => {
                let allowance = new MSTFELLOWI();
                allowance['FELLOW_ID'] = code;
                allowance['ALLOWANCE_ID'] = element.ALLOWANCE_ID;
                allowance['ALLOWANCE_NAME'] = element.ALLOWANCE_NAME;
                allowance['ALLOWANCE_AMOUNT'] = element.ALLOWANCE_AMOUNT;
                allowance['TRAN_NO'] = data.TRAN_NO;
                allowance['STATUS_CODE'] = 0;
                allowance['USER_NAME'] = data.USER_NAME;
                let result3 = await this.MSTFELLOWIRepository.save(allowance);
            }));
        }
        return result;
    }

    //return data for datatable
    async load(options: PaginationOptionsInterface,): Promise<Pagination<MSTFELLOW[]>> {
        var object = {}
        object['STATUS_CODE'] = 0
        object['CHANNEL_APPROVAL_ALLOCATION'] = 0
        const [data, recordsTotal] = await this._mstfellow.findAndCount({
            relations: ['fellowallowance', 'fellowTran', 'fellowallowances', 'fellowID', 'fellowI', 'fellowPayAllowID', 'fellowPayI', 'fellowResID', 'mstfellowID', 'fellowTran.tranType', 'fellowTran.department', 'fellowTran.scheme', 'fellowTran.funAjency'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { TRAN_NO: 'DESC' }
        });
        return new Pagination<MSTFELLOW[]>({
            data,
            recordsTotal,
        });
    }

    async loadpendingchannel(options: PaginationOptionsInterface,): Promise<Pagination<MSTFELLOW[]>> {
        var object = {}
        object['STATUS_CODE'] = 1
        object['CHANNEL_APPROVAL_ALLOCATION'] = 1
        const [data, recordsTotal] = await this._mstfellow.findAndCount({
            relations: ['fellowallowance', 'fellowTran', 'fellowallowances', 'fellowID', 'fellowI', 'fellowPayAllowID', 'fellowPayI', 'fellowResID', 'mstfellowID', 'fellowTran.tranType', 'fellowTran.department', 'fellowTran.scheme', 'fellowTran.funAjency'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { TRAN_NO: 'DESC' }
        });
        return new Pagination<MSTFELLOW[]>({
            data,
            recordsTotal,
        });
    }

    async loadpendingchannelEmp(options: PaginationOptionsInterface,): Promise<Pagination<MSTFELLOW[]>> {
        var object = {}
        object['STATUS_CODE'] = 0
        object['CHANNEL_APPROVAL_ALLOCATION'] = 1
        object['EMP_CODE'] = options.filterData
        const [data, recordsTotal] = await this._mstfellow.findAndCount({
            relations: ['fellowallowance', 'fellowTran', 'fellowallowances', 'fellowID', 'fellowI', 'fellowPayAllowID', 'fellowPayI', 'fellowResID', 'mstfellowID', 'fellowTran.tranType', 'fellowTran.department', 'fellowTran.scheme', 'fellowTran.funAjency'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { TRAN_NO: 'DESC' }
        });
        return new Pagination<MSTFELLOW[]>({
            data,
            recordsTotal,
        });
    }

    //status 1 datatable api
    async statusOne(options: PaginationOptionsInterface,): Promise<Pagination<MSTFELLOW[]>> {
        var object = {}
        object['STATUS_CODE'] = 1
        const [data, recordsTotal] = await this._mstfellow.findAndCount({
            relations: ['fellowallowance', 'fellowTran', 'fellowallowances', 'fellowID', 'fellowI', 'fellowPayAllowID', 'fellowPayI', 'fellowResID', 'mstfellowID', 'fellowTran.tranType', 'fellowTran.department', 'fellowTran.scheme', 'fellowTran.funAjency'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { TRAN_NO: 'DESC' }
        });
        return new Pagination<MSTFELLOW[]>({
            data,
            recordsTotal,
        });
    }

    async statusOneEMP(options: PaginationOptionsInterface,): Promise<Pagination<MSTFELLOW[]>> {
        var object = {}
        object['STATUS_CODE'] = 1
        object['EMP_CODE'] = options.filterData
        const [data, recordsTotal] = await this._mstfellow.findAndCount({
            relations: ['fellowallowance', 'fellowTran', 'fellowallowances', 'fellowID', 'fellowI', 'fellowPayAllowID', 'fellowPayI', 'fellowResID', 'mstfellowID', 'fellowTran.tranType', 'fellowTran.department', 'fellowTran.scheme', 'fellowTran.funAjency'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { TRAN_NO: 'DESC' }
        });
        return new Pagination<MSTFELLOW[]>({
            data,
            recordsTotal,
        });
    }

    //status 0 datatable api
    async statusZero(options: PaginationOptionsInterface,): Promise<Pagination<MSTFELLOW[]>> {
        var object = {}
        object['STATUS_CODE'] = 0
        object['CHANNEL_APPROVAL_ALLOCATION'] = 0
        object['DEPARTMENT_TABLE_ALLOCATION_STATUS'] = 0
        object['HOD_APPROVAL'] = 1

        const [data, recordsTotal] = await this._mstfellow.findAndCount({
            relations: ['fellowallowance', 'fellowTran', 'fellowallowances', 'fellowID', 'fellowI', 'fellowPayAllowID', 'fellowPayI', 'fellowResID', 'mstfellowID', 'fellowTran.tranType', 'fellowTran.department', 'fellowTran.scheme', 'fellowTran.funAjency'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { TRAN_NO: 'DESC' }
        });
        return new Pagination<MSTFELLOW[]>({
            data,
            recordsTotal,
        });
    }
    async statusZeroTable(options: PaginationOptionsInterface,): Promise<Pagination<MSTFELLOW[]>> {
        var object = {}
        object['STATUS_CODE'] = 0
        object['CHANNEL_APPROVAL_ALLOCATION'] = 0
        object['DEPARTMENT_TABLE_ALLOCATION_STATUS'] = 1
        object['HOD_APPROVAL'] = 1
        // object['DEPARTMENT_ALLOCATED_TABLE'] = options.filterData

        // const [data, recordsTotal] = await this._mstfellow.findAndCount({
        //     relations: ['fellowallowance', 'fellowTran', 'fellowallowances', 'fellowID', 'fellowI', 'fellowPayAllowID', 'fellowPayI', 'fellowResID', 'mstfellowID', 'fellowTran.tranType', 'fellowTran.department', 'fellowTran.scheme', 'fellowTran.funAjency'],
        //     take: options.limit,
        //     skip: options.page,
        //     where: object,
        //     order: { TRAN_NO: 'DESC' }
        // });
        const [data, recordsTotal] = await this._mstfellow.createQueryBuilder('fellow')
            .leftJoinAndSelect('fellow.fellowallowance', 'fellowallowance')
            .leftJoinAndSelect('fellow.fellowTran', 'fellowTran')
            .leftJoinAndSelect('fellow.fellowallowances', 'fellowallowances')
            .leftJoinAndSelect('fellow.fellowID', 'fellowID')
            .leftJoinAndSelect('fellow.fellowI', 'fellowI')
            .leftJoinAndSelect('fellow.fellowPayAllowID', 'fellowPayAllowID')
            .leftJoinAndSelect('fellow.fellowPayI', 'fellowPayI')
            .leftJoinAndSelect('fellow.fellowResID', 'fellowResID')
            .leftJoinAndSelect('fellow.mstfellowID', 'mstfellowID')
            .leftJoinAndSelect('fellowTran.tranType', 'tranType')
            .leftJoinAndSelect('fellowTran.department', 'department')
            .leftJoinAndSelect('fellowTran.scheme', 'scheme')
            .leftJoinAndSelect('fellowTran.funAjency', 'funAjency')
            .take(options.limit)
            .skip(options.page)
            .where(object)
            // .andWhere("fellowTran.EMP_CODE =:filter", { filter: options.filterData })
            .orderBy('fellow.CODE', 'DESC')
            .getManyAndCount()
        return new Pagination<MSTFELLOW[]>({
            data,
            recordsTotal,
        });
    }

    async statusZeroHOD(options: PaginationOptionsInterface,): Promise<Pagination<MSTFELLOW[]>> {
        var object = {}
        object['STATUS_CODE'] = 0
        object['HOD_APPROVAL'] = 0
        const [data, recordsTotal] = await this._mstfellow.createQueryBuilder('fellow')
            .leftJoinAndSelect('fellow.fellowallowance', 'fellowallowance')
            .leftJoinAndSelect('fellow.fellowTran', 'fellowTran')
            .leftJoinAndSelect('fellow.fellowallowances', 'fellowallowances')
            .leftJoinAndSelect('fellow.fellowID', 'fellowID')
            .leftJoinAndSelect('fellow.fellowI', 'fellowI')
            .leftJoinAndSelect('fellow.fellowPayAllowID', 'fellowPayAllowID')
            .leftJoinAndSelect('fellow.fellowPayI', 'fellowPayI')
            .leftJoinAndSelect('fellow.fellowResID', 'fellowResID')
            .leftJoinAndSelect('fellow.mstfellowID', 'mstfellowID')
            .leftJoinAndSelect('fellowTran.tranType', 'tranType')
            .leftJoinAndSelect('fellowTran.department', 'department')
            .leftJoinAndSelect('fellowTran.scheme', 'scheme')
            .leftJoinAndSelect('fellowTran.funAjency', 'funAjency')
            .take(options.limit)
            .skip(options.page)
            .where(object)
            .andWhere("fellowTran.DEPT_CODE =:filter", { filter: options.filterData })
            .orderBy('fellow.CODE', 'DESC')
            .getManyAndCount()
        return new Pagination<MSTFELLOW[]>({
            data,
            recordsTotal,
        });
    }




 async statusZeroSuperintendent(options: PaginationOptionsInterface,): Promise<Pagination<MSTFELLOW[]>> { 
        var object = {}
        object['STATUS_CODE'] = 1
        object['HOD_APPROVAL'] = 1
        // object['DEPARTMENT_ALLOCATED_TABLE'] = options.filterData
        // const [data, recordsTotal] = await this._mstfellow.findAndCount({
        //     relations: ['fellowallowance', 'fellowTran', 'fellowallowances', 'fellowID', 'fellowI', 'fellowPayAllowID', 'fellowPayI', 'fellowResID', 'mstfellowID', 
        //     'fellowTran.tranType', 'fellowTran.department', 'fellowTran.scheme', 'fellowTran.funAjency'],
        //     take: options.limit,
        //     skip: options.page,
        //     where: object,
        //     order: { TRAN_NO: 'DESC' }
        // });
        const [data, recordsTotal] = await this._mstfellow.createQueryBuilder('fellow')
            .leftJoinAndSelect('fellow.fellowallowance', 'fellowallowance')
            .leftJoinAndSelect('fellow.fellowTran', 'fellowTran')
            .leftJoinAndSelect('fellow.fellowallowances', 'fellowallowances')
            .leftJoinAndSelect('fellow.fellowID', 'fellowID')
            .leftJoinAndSelect('fellow.fellowI', 'fellowI')
            .leftJoinAndSelect('fellow.fellowPayAllowID', 'fellowPayAllowID')
            .leftJoinAndSelect('fellow.fellowPayI', 'fellowPayI')
            .leftJoinAndSelect('fellow.fellowResID', 'fellowResID')
            .leftJoinAndSelect('fellow.mstfellowID', 'mstfellowID')
            .leftJoinAndSelect('fellowTran.tranType', 'tranType')
            .leftJoinAndSelect('fellowTran.department', 'department')
            .leftJoinAndSelect('fellowTran.scheme', 'scheme')
            .leftJoinAndSelect('fellowTran.funAjency', 'funAjency')
            .take(options.limit)
            .skip(options.page)
            .where(object)
            // .andWhere("fellowTran.EMP_CODE =:filter", { filter: options.filterData })
            .orderBy('fellow.CODE', 'DESC')
            .getManyAndCount()
           return new Pagination<MSTFELLOW[]>({
            data,
            recordsTotal,
        });
    }


    async statusOneHOD(options: PaginationOptionsInterface): Promise<Pagination<MSTFELLOW[]>> {
        var object = {}
        object['STATUS_CODE'] = 1
        object['HOD_APPROVAL'] = 1
        const [data, recordsTotal] = await this._mstfellow.createQueryBuilder('fellow')
            .leftJoinAndSelect('fellow.fellowallowance', 'fellowallowance')
            .leftJoinAndSelect('fellow.fellowTran', 'fellowTran')
            .leftJoinAndSelect('fellow.fellowallowances', 'fellowallowances')
            .leftJoinAndSelect('fellow.fellowID', 'fellowID')
            .leftJoinAndSelect('fellow.fellowI', 'fellowI')
            .leftJoinAndSelect('fellow.fellowPayAllowID', 'fellowPayAllowID')
            .leftJoinAndSelect('fellow.fellowPayI', 'fellowPayI')
            .leftJoinAndSelect('fellow.fellowResID', 'fellowResID')
            .leftJoinAndSelect('fellow.mstfellowID', 'mstfellowID')
            .leftJoinAndSelect('fellowTran.tranType', 'tranType')
            .leftJoinAndSelect('fellowTran.department', 'department')
            .leftJoinAndSelect('fellowTran.scheme', 'scheme')
            .leftJoinAndSelect('fellowTran.funAjency', 'funAjency')
            .take(options.limit)
            .skip(options.page)
            .where(object)
            .orderBy('fellow.CODE', 'DESC')
            .getManyAndCount()
        return new Pagination<MSTFELLOW[]>({
            data,
            recordsTotal,
        });
    }


    async statusCodeZeroDataEMP(options: PaginationOptionsInterface,): Promise<Pagination<MSTFELLOW[]>> {
        var object = {}
        object['STATUS_CODE'] = 0
        object['EMP_CODE'] = options.filterData

        const [data, recordsTotal] = await this._mstfellow.findAndCount({
            relations: ['fellowallowance', 'fellowTran', 'fellowallowances', 'fellowID', 'fellowI', 'fellowPayAllowID', 'fellowPayI', 'fellowResID', 'mstfellowID', 'fellowTran.tranType', 'fellowTran.department', 'fellowTran.scheme', 'fellowTran.funAjency'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });
        return new Pagination<MSTFELLOW[]>({
            data,
            recordsTotal,
        });
    }

    //status 1 datatable api
    async statusTwo(options: PaginationOptionsInterface,): Promise<Pagination<MSTFELLOW[]>> {
        var object = {}
        object['STATUS_CODE'] = 2
        const [data, recordsTotal] = await this._mstfellow.findAndCount({
            relations: ['fellowallowance', 'fellowTran', 'fellowallowances', 'fellowID', 'fellowI', 'fellowPayAllowID', 'fellowPayI', 'fellowResID', 'mstfellowID', 'fellowTran.tranType', 'fellowTran.department', 'fellowTran.scheme', 'fellowTran.funAjency'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { TRAN_NO: 'DESC' }
        });
        return new Pagination<MSTFELLOW[]>({
            data,
            recordsTotal,
        });
    }

    //update fellow
    async updateFellow(data) {
        let date = new Date()
        var mstfellow = new MSTFELLOW();
        mstfellow['CHANNEL_APPROVAL_ALLOCATION'] = data.CHANNEL_APPROVAL_ALLOCATION
        mstfellow['CHANNEL_APPROVAL_ALLOCATION_DATE'] = date
        mstfellow['TABLE_COMMENT'] = data.TABLE_COMMENT
        let updateData = await this._mstfellow.update({ CODE: data.CODE }, mstfellow)
        return updateData
    }

    //update fellow
    // NEW: approve / reject calls on a fellow that does not exist answered 200/201 ("affected: 0") and still wrote channel-approval rows
    private async assertFellowExists(code: any) {
        const id = Number(code);
        if (!id || !(await this._mstfellow.findOne({ where: { CODE: id } }))) {
            throw new BadRequestException('Fellowship request ' + code + ' was not found');
        }
    }

    async updateFellowTable(data) {
        await this.assertFellowExists(data.CODE);
        let date = new Date()
        var mstfellow = new MSTFELLOW();
        mstfellow['DEPARTMENT_TABLE_ALLOCATION_STATUS'] = data.DEPARTMENT_TABLE_ALLOCATION_STATUS
        mstfellow['DEPARTMENT_ALLOCATED_TABLE'] = data.DEPARTMENT_ALLOCATED_TABLE
        mstfellow['DEPARTMENT_TABLE_ALLOCATION_DATE'] = date
        mstfellow['DEPT_COMMENT'] = data.DEPT_COMMENT
        let updateData = await this._mstfellow.update({ CODE: data.CODE }, mstfellow)
        return updateData
    }

    async updateFellowHOD(data) {
        await this.assertFellowExists(data.CODE);
        let date = new Date()
        var mstfellow = new MSTFELLOW();
        mstfellow['HOD_APPROVAL'] = data.HOD_APPROVAL
        mstfellow['HOD_APPROVAL_DATE'] = date
        mstfellow['HOD_COMMENT'] = data.HOD_COMMENT
        mstfellow['STATUS_CODE'] = 1
        let updateData = await this._mstfellow.update({ CODE: data.CODE }, mstfellow)
        return updateData
    }

    //insert into TRNFELLOWPERMISSIONCHANNEL table
    async approveFellowChannel(data) {
        await this.assertFellowExists(data.FELLOW_ID);
        let insertData
        if (data.Priority == 9) {
            let Channel = new CHECKCHANNELPRIORITY();
            Channel['TRAN_NO'] = data.TRAN_NO
            Channel['APPROVED_LAST_PRIORITY'] = data.APPROVED_LAST_PRIORITY
            Channel['TRAN_TYPE_CODE'] = data.TRAN_TYPE_CODE
            Channel['STATUS_CODE'] = 0

            const addData = await this.checkChannelRepository.insert(Channel);

            let proposalChannel = new TRNFELLOWPERMISSIONCHANNEL()
            proposalChannel['TRAN_NO'] = data.TRAN_NO
            proposalChannel['EMP_CODE'] = data.EMP_CODE
            proposalChannel['FELLOW_ID'] = data.FELLOW_ID
            proposalChannel['Priority'] = data.Priority
            proposalChannel['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
            proposalChannel['DATE'] = data.DATE
            proposalChannel['STATUS_CODE'] = 1
            proposalChannel['USER_NAME'] = data.USER_NAME
            proposalChannel['CHANN_COMMENT'] = data.CHANN_COMMENT

            insertData = await this._TRNFELLOWPERMISSIONCHANNEL.save(proposalChannel)

        } else {

            let addData = await this.checkChannelRepository.findOne({
                where: {
                    TRAN_NO: data.TRAN_NO,
                    TRAN_TYPE_CODE: 5
                }
            })


            if (addData.APPROVED_LAST_PRIORITY == data.Priority) {
                let data1 = await this._mstfellow.createQueryBuilder("item")
                    .update(MSTFELLOW)
                    .set({
                        STATUS_CODE: 1
                    })
                    .where("CODE = :CODE", { CODE: data.FELLOW_ID })
                    .execute();
                let proposalChannel = new TRNFELLOWPERMISSIONCHANNEL()
                proposalChannel['TRAN_NO'] = data.TRAN_NO
                proposalChannel['EMP_CODE'] = data.EMP_CODE
                proposalChannel['FELLOW_ID'] = data.FELLOW_ID
                proposalChannel['Priority'] = data.Priority
                proposalChannel['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
                proposalChannel['DATE'] = data.DATE
                proposalChannel['STATUS_CODE'] = 1
                proposalChannel['USER_NAME'] = data.USER_NAME
                proposalChannel['CHANN_COMMENT'] = data.CHANN_COMMENT

                insertData = await this._TRNFELLOWPERMISSIONCHANNEL.save(proposalChannel)

            } else {
                let proposalChannel = new TRNFELLOWPERMISSIONCHANNEL()
                proposalChannel['TRAN_NO'] = data.TRAN_NO
                proposalChannel['EMP_CODE'] = data.EMP_CODE
                proposalChannel['FELLOW_ID'] = data.FELLOW_ID
                proposalChannel['Priority'] = data.Priority
                proposalChannel['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
                proposalChannel['DATE'] = data.DATE
                proposalChannel['STATUS_CODE'] = 1
                proposalChannel['USER_NAME'] = data.USER_NAME
                proposalChannel['CHANN_COMMENT'] = data.CHANN_COMMENT

                insertData = await this._TRNFELLOWPERMISSIONCHANNEL.save(proposalChannel)
            }
        }




        // let result = await this.docflowRepository.find({
        //     where: {
        //         ROLE_ID: MoreThan(data.role)
        //     }
        // })
        // let insertData
        // if (result.length != 0) {
        //     let channel = new TRNFELLOWPERMISSIONCHANNEL()
        //     channel['TRAN_NO'] = data.TRAN_NO
        //     channel['FELLOW_ID'] = data.FELLOW_ID
        //     channel['EMP_CODE'] = data.EMP_CODE
        //     channel['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
        //     channel['DATE'] = data.DATE
        //     channel['Priority'] = data.Priority
        //     channel['STATUS_CODE'] = 1
        //     channel['USER_NAME'] = data.USER_NAME
        //     insertData = await this._TRNFELLOWPERMISSIONCHANNEL.save(channel)

        // } else {
        //     let data1 = await this._mstfellow.createQueryBuilder("item")
        //         .update(MSTFELLOW)
        //         .set({
        //             STATUS_CODE: 1
        //         })
        //         .where("TRAN_NO = :TRAN_NO", { TRAN_NO: data.TRAN_NO })
        //         .execute();
        //     let channel = new TRNFELLOWPERMISSIONCHANNEL()
        //     channel['TRAN_NO'] = data.TRAN_NO
        //     channel['FELLOW_ID'] = data.FELLOW_ID
        //     channel['EMP_CODE'] = data.EMP_CODE
        //     channel['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
        //     channel['DATE'] = data.DATE
        //     channel['STATUS_CODE'] = 1
        //     channel['USER_NAME'] = data.USER_NAME
        //     insertData = await this._TRNFELLOWPERMISSIONCHANNEL.save(channel)
        // }
        return insertData;
    }

    async rejectFellowChannel(data) {
        await this.assertFellowExists(data.FELLOW_ID);
        let result = await this.docflowRepository.find({
            where: {
                ROLE_ID: MoreThan(data.role)
            }
        })
        let insertData
        if (result.length != 0) {
            let channel = new TRNFELLOWPERMISSIONCHANNEL()
            channel['TRAN_NO'] = data.TRAN_NO
            channel['FELLOW_ID'] = data.FELLOW_ID
            channel['EMP_CODE'] = data.EMP_CODE
            channel['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
            channel['DATE'] = data.DATE
            channel['Priority'] = data.Priority
            channel['STATUS_CODE'] = 2
            channel['USER_NAME'] = data.USER_NAME
            insertData = await this._TRNFELLOWPERMISSIONCHANNEL.save(channel)

        } else {
            let data1 = await this._mstfellow.createQueryBuilder("item")
                .update(MSTFELLOW)
                .set({
                    STATUS_CODE: 2
                })
                .where("TRAN_NO = :TRAN_NO", { TRAN_NO: data.TRAN_NO })
                .execute();
            let channel = new TRNFELLOWPERMISSIONCHANNEL()
            channel['TRAN_NO'] = data.TRAN_NO
            channel['FELLOW_ID'] = data.FELLOW_ID
            channel['EMP_CODE'] = data.EMP_CODE
            channel['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
            channel['DATE'] = data.DATE
            channel['STATUS_CODE'] = 2
            channel['USER_NAME'] = data.USER_NAME
            insertData = await this._TRNFELLOWPERMISSIONCHANNEL.save(channel)
        }
        return insertData;
    }

    //insert fellow resignation 
    async insertFellowResign(data) {
        var fellow = new FELLOWRESIGNATION();
        fellow['STATUS_CODE'] = 0;
        fellow['TRAN_NO'] = data.TRAN_NO;
        fellow['USER_NAME'] = data.USER_NAME
        fellow['FELLOW_ID'] = data.FELLOW_ID
        fellow['RESIGNATION_REASON'] = data.RESIGNATION_REASON
        fellow['STATUS'] = data.STATUS
        fellow['DEPARTMENT_COMMENT'] = data.DEPARTMENT_COMMENT
        fellow['USER_CODE'] = data.USER_CODE
        let result = await this._fellowResign.save(fellow);

        if (result) {
            let code = result.CODE;
            //Image upload in upload folder
            // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
            await Promise.all((data.File).map(async (element) => {
                for (const [key, value] of Object.entries(element)) {

                    let matches = value.toString().match(/^data:(.+);base64,(.+)$/);
                    let response: any = {};
                    if (!matches || matches.length !== 3) {
                        return null;
                    }

                    if (!fs.existsSync('upload')) {
                        fs.mkdirSync('upload', { recursive: true });
                    }
                    if (!fs.existsSync(`upload/${result.TRAN_NO}`)) {
                        fs.mkdirSync(`upload/${result.TRAN_NO}`, { recursive: true });
                    }

                    response.type = matches[1];

                    response.data = Buffer.from(matches[2], 'base64');
                    // const ext = mime.extension(response.type);

                    // base64 encoded data doesn't contain commas
                    let mimeType = value.toString().match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0].split("/");

                    const buffer = Buffer.from(matches[2]);
                    const file_size = (buffer.length / 1e+6).toString();
                    const file_name = uniqueFileId();
                    const file_path: string = `upload/${result.TRAN_NO}/${result.TRAN_NO}_${result.CODE}_resignation.${mimeType[1]}`;
                    fs.writeFile(file_path, response.data, 'base64', function (err) {
                        if (err) throw err
                    })

                    //update file path
                    let result1 = await this._fellowResign.update(result.CODE, { 'RESIGN_ATTACH': file_path });
                }
            }));
        }
        return result;
    }

    async resfellowUpdate(data) {
        let date = new Date()
        var mstfellow = new FELLOWRESIGNATION();
        mstfellow['STATUS'] = data.STATUS
        let updateData = await this._fellowResign.update({ FELLOW_ID: data.FELLOW_ID }, mstfellow)
        return updateData
    }

    //update mstfellow status 
    async updatemstFellow(data) {
        var mstfellow = new MSTFELLOW();
        mstfellow['STATUS_CODE'] = data.STATUS_CODE
        let updateData = await this._mstfellow.update({ TRAN_NO: data.TRAN_NO }, mstfellow)
        return updateData
    }

    // NEW: same rule as the fellow screen (fellow-form.component.ts): usable = received - sum of earlier payments, where
    // received = ITEM_SANC_COST of the Manpower head (ITEM_HEAD_CODE 2) for the current financial year (Apr-Mar).
    // BALANCE_CHECK=off | warn (log only) | enforce (default) (HTTP 400)
    private async checkFellowBalance(data: any) {
        const mode = process.env.BALANCE_CHECK || 'enforce';
        if (mode === 'off' || !data || !data.TRAN_NO) return;
        try {
            const now = new Date();
            const y = now.getFullYear();
            const fy0 = now.getMonth() > 2 ? y : y - 1;
            const fy = fy0 + '-' + (fy0 + 1);
            const rows = await this.FELLOWPAYMENTRepository.manager.getRepository(TRNPMSPROPOSALPSANCTIONBUDGET)
                .find({ where: { TRAN_NO: data.TRAN_NO, ITEM_HEAD_CODE: 2, YEAR: fy } });
            if (!rows.length) return;
            const received = Number(rows[rows.length - 1].ITEM_SANC_COST || 0);
            const earlier = await this.FELLOWPAYMENTRepository.find({ where: { TRAN_NO: data.TRAN_NO } });
            const spent = earlier.reduce((a, p) => a + Number(p.TOTAL_PAYMENT || 0), 0);
            const asking = Number(data.TOTAL_PAYMENT || 0);
            if (spent + asking > received) {
                new Logger('BalanceCheck').warn('TRAN_NO ' + data.TRAN_NO + ': fellow payment ' + asking + ' + paid ' + spent + ' > received ' + received);
                if (mode === 'enforce') {
                    throw new BadRequestException('Your have reached your maximum balance limit, your available balance is Rs. ' + Math.max(received - spent, 0) + '.00');
                }
            }
        } catch (e) {
            if (e instanceof BadRequestException) throw e;
            new Logger('BalanceCheck').error('fellow balance check failed (ignored): ' + e);
        }
    }

    // NEW (S10-03 / S10-04): a salary request must be a positive amount and the same payment number must not be requested twice
    // for one fellow (unless the earlier one was rejected). FELLOW_PAYMENT_CHECK=enforce (default) | warn | off
    private async assertFellowPaymentOk(data: any) {
        const mode = process.env.FELLOW_PAYMENT_CHECK || 'enforce';
        if (mode === 'off') { return; }
        const problems: string[] = [];
        const amt = Number(String(data.TOTAL_PAYMENT === undefined || data.TOTAL_PAYMENT === null ? '' : data.TOTAL_PAYMENT).replace(/,/g, ''));
        if (!isFinite(amt) || amt <= 0) { problems.push('Total payment must be a number greater than zero'); }
        const prev = await this.FELLOWPAYMENTRepository.find({ where: { FELLOW_ID: data.FELLOW_ID, PAYMENT_NUMBER: data.PAYMENT_NUMBER } as any });
        if (prev.some((x: any) => Number(x.IS_APPROVED_PROJECT) !== 2 && Number(x.IS_APPROVED_FINANCE) !== 2)) {
            problems.push('Payment number ' + data.PAYMENT_NUMBER + ' is already requested for this fellow');
        }
        if (problems.length) {
            console.warn('[FELLOW_PAYMENT_CHECK] fellow ' + data.FELLOW_ID + ': ' + problems.join('; '));
            if (mode === 'enforce') { throw new BadRequestException(problems.join('. ')); }
        }
    }

    async insertFellowPaymentI(data) {
        await this.assertFellowPaymentOk(data);
        await this.checkFellowBalance(data);
        let fellowPay = new FELLOWPAYMENT()
        fellowPay['TRAN_NO'] = data.TRAN_NO
        fellowPay['FELLOW_ID'] = data.FELLOW_ID
        fellowPay['TOTAL_PAYMENT'] = data.TOTAL_PAYMENT
        fellowPay['PAYMENT_NUMBER'] = data.PAYMENT_NUMBER
        fellowPay['IS_APPROVED_PROJECT'] = 0
        fellowPay['IS_APPROVED_FINANCE'] = 0

        let result = await this.FELLOWPAYMENTRepository.save(fellowPay)

        if (result) {
            let code = result.CODE;
            // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
            await Promise.all((data.allowanceGrid1).map(async (element) => {
                let fellowPayI = new FELLOWPAYMENTI()
                fellowPayI['TRAN_NO'] = data.TRAN_NO
                fellowPayI['FELLOW_ID'] = data.FELLOW_ID
                fellowPayI['FELLOW_PAYMENT_ID'] = fellowPay.CODE
                fellowPayI['START_DATE'] = element.START_DATE
                fellowPayI['END_DATE'] = element.END_DATE
                fellowPayI['FELLOWSHIP'] = element.FELLOWSHIP
                fellowPayI['PAIDLEAVE'] = element.PAIDLEAVE
                fellowPayI['UNPAIDLEAVE'] = element.UNPAIDLEAVE
                fellowPayI['TOTALDAYS'] = element.TOTALDAYS
                fellowPayI['STATUS_CODE'] = 0;
                let pay = await this.FELLOWPAYMENTIRepository.insert(fellowPayI)
            }));

            //insert Allowance related data
            // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
            await Promise.all((data.newallowanceGrid).map(async element => {
                let allowance = new FELLOWPAYMENTALLOWANCE();
                allowance['TRAN_NO'] = data.TRAN_NO
                allowance['FELLOW_PAYMENT_ID'] = fellowPay.CODE
                allowance['MSTFELLOW_ALLOWANCE_ID'] = element.ALLOWANCE_ID
                allowance['ALLOWANCE_AMOUNT'] = element.ALLOWANCE_AMOUNT;
                allowance['FELLOW_ID'] = data.FELLOW_ID;
                allowance['STATUS_CODE'] = 0;
                allowance['USER_NAME'] = data.USER_NAME;

                let result3 = await this.FELLOWPAYMENTALLOWANCERepository.save(allowance);
            }));
            // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
            await Promise.all((data.LeaveGrid).map(async element => {
                let allowance = new FELLOWPAYMENTLEAVE();
                allowance['TRAN_NO'] = data.TRAN_NO
                allowance['FELLOW_PAYMENT_ID'] = fellowPay.CODE
                allowance['FELLOW_ID'] = data.FELLOW_ID;
                allowance['LEAVE_DATE'] = element.LEAVE_DATE;
                allowance['LEAVE_COMMENT'] = element.LEAVE_COMMENT;
                allowance['STATUS_CODE'] = 0;
                allowance['USER_NAME'] = data.USER_NAME;
                let result3 = await this.FELLOWPAYMENTLEAVERepository.save(allowance);
            }));

        }

    }

    //update dept fellow
    async updateDeptFellow(data) {
        let date = new Date()
        let fellow = new FELLOWPAYMENT()
        fellow['IS_APPROVED_PROJECT'] = data.IS_APPROVED_PROJECT
        fellow['STATUS_DATE'] = date
        fellow['DEPT_USER_CODE'] = data.DEPT_USER_CODE
        fellow['PROJECT_USER_COMMENT'] = data.PROJECT_USER_COMMENT
        let updateDept = await this.FELLOWPAYMENTRepository.update({ FELLOW_ID: data.FELLOW_ID }, fellow)
    }

    //update finance fellow
    async updateFianaceFellow(data) {
        let fellow = new FELLOWPAYMENT()
        fellow['IS_APPROVED_FINANCE'] = data.IS_APPROVED_FINANCE
        fellow['STATUS_DATE'] = data.STATUS_DATE
        fellow['FINANCE_USER_CODE'] = data.FINANCE_USER_CODE
        fellow['FINANCE_USER_COMMENT'] = data.FINANCE_USER_COMMENT
        let updateDept = await this.FELLOWPAYMENTRepository.update({ FELLOW_ID: data.FELLOW_ID }, fellow)
    }

    //update finance fellow
    async updateFellowStatus(data) {
        let fellow = new FELLOWPAYMENT()
        fellow['STATUS_CODE'] = data.STATUS_CODE
        let updateDept = await this.FELLOWPAYMENTRepository.update({ TRAN_NO: data.TRAN_NO }, fellow)
    }

    async getFellowAllowanceList() {
        let list = await this.MSTFELLOWIRepository.find({
            order: { CODE: 'ASC' }
        })
        return list
    }

    async updateFellowDetails(data) {
        //Insert MSTFELLOW table data
        var mstfellow = new MSTFELLOW();
        mstfellow['NAME'] = data.NAME;
        mstfellow['JOINING_DATE'] = data.JOINING_DATE;
        mstfellow['END_DATE'] = data.END_DATE;
        mstfellow['FELLOWSHIP'] = data.FELLOWSHIP;
        mstfellow['PROJECT_OWNER_ID'] = data.PROJECT_OWNER_ID;
        mstfellow['STATUS_CODE'] = 0;
        mstfellow['CHANNEL_APPROVAL_ALLOCATION'] = 0;
        mstfellow['TRAN_NO'] = data.TRAN_NO;
        mstfellow['USER_NAME'] = data.USER_NAME
        mstfellow['EMP_CODE'] = data.EMP_CODE
        mstfellow['EMAIL'] = data.EMAIL
        mstfellow['CONTACT'] = data.CONTACT

        let result = await this._mstfellow.update({ CODE: data.CODE }, mstfellow);

        if (result) {
            let code = data.CODE;
            //Image upload in upload folder
            // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
            await Promise.all((data.File).map(async (element) => {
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
                    const file_path: string = `upload/${data.TRAN_NO}/${data.TRAN_NO}_${data.CODE}_resume.${mimeType[1]}`;
                    fs.writeFile(file_path, response.data, 'base64', function (err) {
                        if (err) throw err
                    })

                    //update file path
                    let result1 = await this._mstfellow.update(data.CODE, { 'ATTACHMENT': file_path });

                }
            }));

            // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
            await Promise.all((data.delAllowanceGrid).map(async element => {
                if (element.CODE != undefined || element.CODE != null) {
                    let result = await this.MSTFELLOWIRepository.delete({ CODE: element.CODE });
                }
            }));
            //insert Allowance related data
            // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
            await Promise.all((data.Allownce).map(async element => {
                let allowance = new MSTFELLOWI();
                allowance['FELLOW_ID'] = data.CODE;
                allowance['ALLOWANCE_ID'] = element.ALLOWANCE_ID;
                allowance['ALLOWANCE_NAME'] = element.ALLOWANCE_NAME;
                allowance['ALLOWANCE_AMOUNT'] = element.ALLOWANCE_AMOUNT;
                allowance['TRAN_NO'] = data.TRAN_NO;
                allowance['STATUS_CODE'] = 0;
                allowance['USER_NAME'] = data.USER_NAME;
                allowance['CODE'] = element.CODE;
                let result3 = await this.MSTFELLOWIRepository.save(allowance);
            }));
        }
        return result;
    }

    async edit(CODE): Promise<MSTFELLOW> {
        return await this._mstfellow.findOne({ where: CODE,
            relations: ['fellowTran', 'fellowI', 'fellowI.fellowIallowance', 'fellowPayI', 'fellowLeave', 'fellowPayAllowID', 'fellowPayAllowID.FellowPayAllow', 'fellowID', 'fellowResID'],
        });
    }

    async gettranFellow(TRAN_NO): Promise<FELLOWPAYMENT[]> {
        return await this.FELLOWPAYMENTRepository.find({ where: TRAN_NO });
    }

    async editfirstpaymrnt(FELLOW_ID): Promise<FELLOWPAYMENT[]> {
        return await this.FELLOWPAYMENTRepository.find({ where: FELLOW_ID });
    }

    async payment(options: PaginationOptionsInterface,): Promise<Pagination<MSTFELLOW[]>> {
        var object = {}
        object['PAYMENT_NUMBER'] = 1
        const [data, recordsTotal] = await this._mstfellow.createQueryBuilder('fellow')
            .leftJoinAndSelect('fellow.fellowTran', 'fellowTran')
            .innerJoinAndSelect('fellowTran.department', 'department')
            .innerJoinAndSelect('fellowTran.scheme', 'scheme')
            .innerJoinAndSelect('fellowTran.funAjency', 'funAjency')
            .leftJoinAndSelect('fellow.fellowPayI', 'fellowPayI')
            .leftJoinAndSelect('fellow.fellowID', 'fellowID')
            .leftJoinAndSelect('fellow.fellowLeave', 'fellowLeave')
            .leftJoinAndSelect('fellow.fellowPayAllowID', 'fellowPayAllowID')
            .leftJoinAndSelect('fellowPayAllowID.FellowPayAllow', 'FellowPayAllow')
            .take(options.limit)
            .skip(options.page)
            .where('fellowID.PAYMENT_NUMBER = :id', { id: 1 })
            .andWhere('fellowID.IS_APPROVED_PROJECT = :pid', { pid: 0 })

            .orderBy('fellow.CODE', 'DESC')
            .getManyAndCount()
        return new Pagination<MSTFELLOW[]>({
            data,
            recordsTotal,
        });
    }

    async Nextpayment(options: PaginationOptionsInterface,): Promise<Pagination<MSTFELLOW[]>> {
        var object = {}
        // object['PAYMENT_NUMBER'] = 1
        const [data, recordsTotal] = await this._mstfellow.createQueryBuilder('fellow')
            .leftJoinAndSelect('fellow.fellowTran', 'fellowTran')
            .innerJoinAndSelect('fellowTran.department', 'department')
            .innerJoinAndSelect('fellowTran.scheme', 'scheme')
            .innerJoinAndSelect('fellowTran.funAjency', 'funAjency')
            .leftJoinAndSelect('fellow.fellowPayI', 'fellowPayI')
            .leftJoinAndSelect('fellow.fellowID', 'fellowID')
            .leftJoinAndSelect('fellow.fellowLeave', 'fellowLeave')
            .leftJoinAndSelect('fellow.fellowPayAllowID', 'fellowPayAllowID')
            .leftJoinAndSelect('fellowPayAllowID.FellowPayAllow', 'FellowPayAllow')
            .take(options.limit)
            .skip(options.page)
            .where('fellowID.PAYMENT_NUMBER > :id', { id: 1 })

            .orderBy('fellow.CODE', 'DESC')
            .getManyAndCount()
        return new Pagination<MSTFELLOW[]>({
            data,
            recordsTotal,
        });
    }

    async resignation(options: PaginationOptionsInterface,): Promise<Pagination2<FELLOWRESIGNATION[]>> {
        var object = {}
        // object['PAYMENT_NUMBER'] = 1
        const [data, recordsTotal] = await this._fellowResign.createQueryBuilder('fellow')
            .leftJoinAndSelect('fellow.fellowResignTran', 'fellowResignTran')
            .innerJoinAndSelect('fellowResignTran.department', 'department')
            .innerJoinAndSelect('fellowResignTran.scheme', 'scheme')
            .innerJoinAndSelect('fellowResignTran.funAjency', 'funAjency')
            .take(options.limit)
            .skip(options.page)
            // OLD (invalid SQL - no comparison, always 500): .where('fellowResignTran.EMP_CODE', { id: options.filterData })
            .where('fellowResignTran.EMP_CODE = :id', { id: options.filterData })
            .orderBy('fellow.CODE', 'DESC')
            .getManyAndCount()
        return new Pagination2<FELLOWRESIGNATION[]>({
            data,
            recordsTotal,
        });
    }
    async resignationEmp(options: PaginationOptionsInterface,): Promise<Pagination2<FELLOWRESIGNATION[]>> {
        var object = {}
        // object['PAYMENT_NUMBER'] = 1
        const [data, recordsTotal] = await this._fellowResign.createQueryBuilder('fellow')
            .leftJoinAndSelect('fellow.fellowResignTran', 'fellowResignTran')
            .innerJoinAndSelect('fellowResignTran.department', 'department')
            .innerJoinAndSelect('fellowResignTran.scheme', 'scheme')
            .innerJoinAndSelect('fellowResignTran.funAjency', 'funAjency')
            .take(options.limit)
            .skip(options.page)
            .orderBy('fellow.CODE', 'DESC')
            .getManyAndCount()
        return new Pagination2<FELLOWRESIGNATION[]>({
            data,
            recordsTotal,
        });
    }

    getChannelApproveData(FELLOW_ID) {
        let data = this._TRNFELLOWPERMISSIONCHANNEL.find(FELLOW_ID);
        return data
    }

}
