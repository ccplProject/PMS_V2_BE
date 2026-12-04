import { uniqueFileId } from '../../common/unique-file-id';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { TRNPMSPROPOSALPSANCTIONBUDGET } from 'src/entity/TRNPMSPROPOSALPSANCTIONBUDGET.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, In, MoreThan, Repository } from 'typeorm';
import { REQUESTTRAVELPERMISSION } from '../../entity/REQUESTTRAVELPERMISSION.entity'
import * as fs from 'fs';
import { REQUESTTRAVELPERMISSIONATTACH } from 'src/entity/REQUESTTRAVELPERMISSIONATTACH.entity';
import { PaginationOptionsInterface } from 'src/pagination/pagination.option.interface';
import { Pagination } from './travel-agenciespagination/pagination';
import { TRNTRAVELPERMISSIONCHANNEL } from '../../entity/TRNTRAVELPERMISSIONCHANNEL.entity'
import { MSTDOCUMENT_FLOW_MASTER } from '../../entity/MSTDOCUMENT_FLOW_MASTER.entity'
import { ASACTUALTRAVELESTIMATE } from '../../entity/ASACTUALTRAVELESTIMATE.entity';
import { ASACTUALTRAVELESTIMATEATTACH } from '../../entity/ASACTUALTRAVELESTIMATEATTACH.entity';
import { TRAVELPLANAME } from 'src/entity/NAMETRAVELPLAN.entity';
import { CHECKCHANNELPRIORITY } from 'src/entity/CHECKCHANNELPRIORITY.entity';
import { Pagination1 } from './asactualtravel-agenciespagination/pagination';
import { TRNPMSPROPOSALTABLETRAVELATTACH } from 'src/entity/TRNPMSPROPOSALTABLETRAVELATTACH.entity';
import { MSTEMPROLEDEFINE } from 'src/entity/MSTEMPROLEDEFINE.entity';
import { TRNPMSPROPOSAL } from 'src/entity/TRNPMSPROPOSAL.entity';
import { MailService } from 'src/mail/mail.service';
import { MSTFUNDINGAGENCY } from 'src/entity/MSTFUNDINGAGENCY.entity';
import { MSTCOMMDEPARTMENT } from 'src/entity/MSTCOMMDEPARTMENT.entity';
import { assertProjectYearNotPassed } from 'src/utility/project-lock.util';
import { assertYearOpen, currentProjectYear, recordYear } from 'src/utility/project-year.util';

var path = require('path');
const ejs = require('ejs');

@Injectable()
export class TravelService {
    constructor(
        private readonly _MailService: MailService,

        @InjectRepository(REQUESTTRAVELPERMISSION) private readonly REQUESTTRAVELPERMISSIONRepository: Repository<REQUESTTRAVELPERMISSION>,
        @InjectRepository(REQUESTTRAVELPERMISSIONATTACH) private readonly REQUESTTRAVELPERMISSIONATTACHRepository: Repository<REQUESTTRAVELPERMISSIONATTACH>,
        @InjectRepository(TRNTRAVELPERMISSIONCHANNEL) private readonly TRNTRAVELPERMISSIONCHANNELRepository: Repository<TRNTRAVELPERMISSIONCHANNEL>,
        @InjectRepository(ASACTUALTRAVELESTIMATE) private readonly ASACTUALTRAVELESTIMATERepository: Repository<ASACTUALTRAVELESTIMATE>,
        @InjectRepository(ASACTUALTRAVELESTIMATEATTACH) private readonly ASACTUALTRAVELESTIMATEATTACHRepository: Repository<ASACTUALTRAVELESTIMATEATTACH>,
        @InjectRepository(TRAVELPLANAME) private readonly TRAVELPLANAMERepository: Repository<TRAVELPLANAME>,
        @InjectRepository(MSTDOCUMENT_FLOW_MASTER) private readonly docflowRepository: Repository<MSTDOCUMENT_FLOW_MASTER>,
        @InjectRepository(CHECKCHANNELPRIORITY) private readonly checkChannelRepository: Repository<CHECKCHANNELPRIORITY>,
        @InjectRepository(TRNPMSPROPOSALTABLETRAVELATTACH) private readonly TRNPMSPROPOSALTABLETRAVELATTACHRepository: Repository<TRNPMSPROPOSALTABLETRAVELATTACH>,
        @InjectRepository(MSTEMPROLEDEFINE) private readonly MSTEMPROLEDEFINERepository: Repository<MSTEMPROLEDEFINE>,
        @InjectRepository(TRNPMSPROPOSAL) private readonly proposalRepository: Repository<TRNPMSPROPOSAL>,
        @InjectRepository(MSTFUNDINGAGENCY) private readonly MSTFUNDINGAGENCYRepository: Repository<MSTFUNDINGAGENCY>,
        @InjectRepository(MSTCOMMDEPARTMENT) private readonly MSTCOMMDEPARTMENTRepository: Repository<MSTCOMMDEPARTMENT>,
    ) { }


    async edit(TRAN_NO): Promise<REQUESTTRAVELPERMISSION[]> {
        return await this.REQUESTTRAVELPERMISSIONRepository.find({ where: TRAN_NO });
    }
    async editasactual(CODE): Promise<ASACTUALTRAVELESTIMATE[]> {
        var object = {}
        // NEW: @Param() hands over an object ({CODE:'2'}); TypeORM 0.3 refuses an object as a value (HTTP 500) - use the number
        object['TRAVEL_PERMISSION_ID'] = (CODE && typeof CODE === 'object') ? Number(CODE.CODE) : CODE
        return await this.ASACTUALTRAVELESTIMATERepository.find({ where: object, });
    }

    // NEW: the "usable balance" rule existed ONLY in the browser (travel.component.ts -> checkamt). Same rule on the server:
    //   received = ITEM_SANC_COST of the Travel head (ITEM_HEAD_CODE 3) for the current financial year (Apr-Mar)
    //   spent    = per existing travel plan: its actual expenditure if entered, otherwise its approximate expenditure
    //   a new request is refused when spent + new request > received.
    // BALANCE_CHECK=off | warn (log only) | enforce (default) (HTTP 400 with the same wording as the screen)
    private async checkTravelBalance(data: any) {
        const mode = process.env.BALANCE_CHECK || 'enforce';
        if (mode === 'off' || !data || !data.TRAN_NO || !Array.isArray(data.TravelData)) return;
        try {
            const now = new Date();
            const y = now.getFullYear();
            const fy0 = now.getMonth() > 2 ? y : y - 1;
            const fy = fy0 + '-' + (fy0 + 1);
            const m = this.proposalRepository.manager;
            // NEW: sanction rows are stored per PROJECT year ('1' / '2'), so the old financial-year lookup ('2026-2027') found nothing and the check
            // never ran. Look the Travel head up by the project's current year first; the old financial-year lookup stays as the fallback.
            const projYear = await currentProjectYear(this.proposalRepository, Number(data.TRAN_NO));
            let rows = (await m.getRepository(TRNPMSPROPOSALPSANCTIONBUDGET).find({ where: { TRAN_NO: data.TRAN_NO, ITEM_HEAD_CODE: 3 }, order: { CODE: 'ASC' } })).filter(r => recordYear(r) === projYear);
            if (!rows.length) rows = await m.getRepository(TRNPMSPROPOSALPSANCTIONBUDGET).find({ where: { TRAN_NO: data.TRAN_NO, ITEM_HEAD_CODE: 3, YEAR: fy } });
            if (!rows.length) return; // nothing sanctioned for travel this year: the screen does not compare either
            const received = Number(rows[rows.length - 1].ITEM_SANC_COST || 0);
            // NEW: only this project year, and not the plans that were rejected (STATUS 2 / HOD rejected)
            const livePlans = new Set((await this.TRAVELPLANAMERepository.find({ where: { TRAN_NO: data.TRAN_NO } }))
                .filter(p => recordYear(p) === projYear && Number(p.STATUS_CODE) !== 2 && Number(p.HOD_APPROVAL) !== 2).map(p => Number(p.CODE)));
            const requests = (await this.REQUESTTRAVELPERMISSIONRepository.find({ where: { TRAN_NO: data.TRAN_NO } })).filter(r => livePlans.has(Number(r.TRAVEL_NAME_CODE)));
            const actuals = (await this.ASACTUALTRAVELESTIMATERepository.find({ where: { TRAN_NO: data.TRAN_NO } })).filter(a => recordYear(a) === projYear);
            const actualByPlan = new Map<number, number>();
            actuals.forEach(a => actualByPlan.set(Number(a.TRAVEL_PERMISSION_ID), (actualByPlan.get(Number(a.TRAVEL_PERMISSION_ID)) || 0) + Number(a.ACTUAL_EXPENDITURE || 0)));
            const approxByPlan = new Map<number, number>();
            requests.forEach(r => approxByPlan.set(Number(r.TRAVEL_NAME_CODE), (approxByPlan.get(Number(r.TRAVEL_NAME_CODE)) || 0) + Number(r.APPROX_EXPENDITURE || 0)));
            let spent = 0;
            approxByPlan.forEach((approx, plan) => { spent += actualByPlan.has(plan) ? actualByPlan.get(plan) : approx; });
            const asking = data.TravelData.reduce((a, t) => a + Number(t.APPROX_EXPENDITURE || 0), 0);
            if (spent + asking > received) {
                const available = Math.max(received - spent, 0);
                new Logger('BalanceCheck').warn('TRAN_NO ' + data.TRAN_NO + ': request ' + asking + ' + spent ' + spent + ' > received ' + received);
                if (mode === 'enforce') {
                    throw new BadRequestException('Your have reached your maximum balance limit, your available balance is Rs. ' + available + '.00');
                }
            }
        } catch (e) {
            if (e instanceof BadRequestException) throw e;
            new Logger('BalanceCheck').error('balance check failed (ignored): ' + e);
        }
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

    async checkPending(tranNoRaw: any) {
        const tranNo = this.parseOptionalInt(tranNoRaw);
        if (tranNo === null) {
            return { hasPending: false };
        }
        const existingPending = await this.TRAVELPLANAMERepository.findOne({
            where: {
                TRAN_NO: tranNo,
                STATUS_CODE: In([0, 2])
            },
            relations: ['travelName']
        });
        const hasValidItems = existingPending && Array.isArray(existingPending.travelName) && existingPending.travelName.length > 0;
        return {
            hasPending: !!hasValidItems,
            pendingCode: hasValidItems ? existingPending.CODE : null
        };
    }

    //insert into travel permission and attachment
    async insert(data) {
        await this.checkTravelBalance(data);
        if (data && data.TRAN_NO) {
            const proposal = await this.proposalRepository.findOne({ where: { TRAN_NO: data.TRAN_NO } });
            assertProjectYearNotPassed(proposal);
        }
        const projYear = data && data.TRAN_NO ? await currentProjectYear(this.proposalRepository, Number(data.TRAN_NO)) : 1; // NEW: project year this request is made in
        let travelName = new TRAVELPLANAME()
        travelName['PROJECT_YEAR'] = projYear // NEW
        travelName['TRAN_NO'] = data.TRAN_NO
        travelName['TRAVEL_PLAN_NAME'] = data.TRAVEL_PLAN_NAME
        travelName['EMP_CODE'] = data.EMP_CODE
        travelName['STATUS_CODE'] = 0
        travelName['CHANNEL_APPROVAL_ALLOCATION'] = 0
        travelName['HOD_APPROVAL'] = 0
        travelName['DEPARTMENT_TABLE_ALLOCATION_STATUS'] = 0
        let travelPermissionName = await this.TRAVELPLANAMERepository.save(travelName)
        let mode = []
        let modeName = []
        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((data.TravelData).map(async (element) => {
            mode = []
            modeName = []
            let travel = new REQUESTTRAVELPERMISSION()
            travel['TRAN_NO'] = data.TRAN_NO
            travel['PROJECT_YEAR'] = projYear // NEW
            travel['EMP_CODE'] = data.EMP_CODE
            travel['TRAVEL_FROM'] = element.TRAVEL_FROM
            travel['TRAVEL_TO'] = element.TRAVEL_TO
            for (let i = 0; i <= element.TRAVEL_MODE_ID.length - 1; i++) {
                mode.push(`${(element.TRAVEL_MODE_ID[i].CODE)}`)
                // NEW: name list can be shorter than the id list / missing -> fall back to the id entry's own NAME instead of crashing
                modeName.push(element.TRAVEL_MODE_NAME?.[i]?.NAME ?? element.TRAVEL_MODE_ID[i]?.NAME ?? '')
            }
            travel['TRAVEL_MODE_ID'] = mode.toString()
            travel['TRAVEL_MODE_NAME'] = modeName.toString()
            travel['APPROX_EXPENDITURE'] = element.APPROX_EXPENDITURE
            travel['TRAVEL_START_DATE'] = element.TRAVEL_START_DATE
            travel['TRAVEL_END_DATE'] = element.TRAVEL_END_DATE
            travel['COMMENT'] = element.COMMENT
            travel['STATUS_CODE'] = 0
            travel['USER_NAME'] = data.USER_NAME
            travel['TRAVEL_NAME_CODE'] = travelPermissionName.CODE
            let travelPermission = await this.REQUESTTRAVELPERMISSIONRepository.save(travel)

            // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
            await Promise.all((element.Document).map(async (element) => {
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
                    const file_path: string = `upload/${data.TRAN_NO}/${file_name}.${mimeType[1]}`;
                    fs.writeFile(file_path, response.data, 'base64', function (err) {
                        if (err) throw err
                    })

                    let document = new REQUESTTRAVELPERMISSIONATTACH()
                    document['TRAN_NO'] = Number(travel.TRAN_NO)
                    document['DOC_CODE'] = Number(key)
                    document['ATTACH_PATH'] = file_path
                    document['TRAVEL_CODE'] = travelPermission.CODE
                    document['STATUS_CODE'] = 0
                    document['USER_NAME'] = data.USER_NAME

                    const doc = await this.REQUESTTRAVELPERMISSIONATTACHRepository.insert(document)
                }
            }));
        }));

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
                "fundingAgencyName": funding?.NAME, // NEW: ?. (the screen sends no agency / department, so this used to throw -> HTTP 500 after the data was saved)
                "piname": data.SHORT_NAME,
                "deptName": department?.NAME,
            },
        };

        // const filePathName = path.resolve(__dirname, './template/piemail.ejs');
        // const htmlString = fs.readFileSync(filePathName).toString();

        // const ejsData = await ejs.render(htmlString, data1, function (res, req) {
        //     res.render('', data)
        // });

        // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata.employeeid['EMAIL'])
    }

    async updatetravel(data) {
        // NEW: a travel request of a closed project year is frozen
        if (data?.TRAN_NO && data?.CODE) {
            const plan = await this.TRAVELPLANAMERepository.findOne({ where: { CODE: Number(data.CODE) } });
            if (plan) assertYearOpen(recordYear(plan), await currentProjectYear(this.proposalRepository, Number(data.TRAN_NO)));
        }

        let mode = []
        let modeName = []
        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((data.delgriddata || []).map(async element => {
            if (element.CODE != undefined || element.CODE != null) {

                // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
                await Promise.all((element.travelAttach || []).map(async ele => {
                    let result1 = await this.REQUESTTRAVELPERMISSIONATTACHRepository.delete({ CODE: ele.CODE });

                }));


                let result = await this.REQUESTTRAVELPERMISSIONRepository.delete({ CODE: element.CODE });

            }
        }));

        let travelName = new TRAVELPLANAME()
        travelName['STATUS_CODE'] = 0
        travelName['CHANNEL_APPROVAL_ALLOCATION'] = 0
        travelName['HOD_APPROVAL'] = 0
        travelName['DEPARTMENT_TABLE_ALLOCATION_STATUS'] = 0
        // NEW: the plan row is identified by its own CODE. It used update(data.TRAN_NO, ...), i.e. it reset the plan whose CODE happens to equal
        // the project number (another project's request!) and left this one untouched. Old behaviour stays only when no plan CODE is sent.
        let travelPermissionName = await this.TRAVELPLANAMERepository.update(data.CODE !== undefined && data.CODE !== null && data.CODE !== '' ? Number(data.CODE) : data.TRAN_NO, travelName)

        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((data.TravelData).map(async (element) => {
            mode = []
            modeName = []
            let travel = new REQUESTTRAVELPERMISSION()
            travel['EMP_CODE'] = data.EMP_CODE
            travel['TRAVEL_FROM'] = element.TRAVEL_FROM
            travel['TRAVEL_TO'] = element.TRAVEL_TO
            // NEW: a row that comes back from the database has its modes as plain text ("8" / "BUS"), not as a list of {CODE, NAME}. Walking that
            // text character by character produced garbage ("undefined,undefined" / ",,,,"), so plain text is kept as it is.
            if (Array.isArray(element.TRAVEL_MODE_ID)) {
                for (let i = 0; i <= element.TRAVEL_MODE_ID.length - 1; i++) {
                    mode.push(`${(element.TRAVEL_MODE_ID[i].CODE)}`)
                    modeName.push(element.TRAVEL_MODE_NAME?.[i]?.NAME ?? element.TRAVEL_MODE_ID[i]?.NAME ?? '')
                }
                travel['TRAVEL_MODE_ID'] = mode.toString()
                travel['TRAVEL_MODE_NAME'] = modeName.toString()
            } else {
                if (element.TRAVEL_MODE_ID !== undefined && element.TRAVEL_MODE_ID !== null) travel['TRAVEL_MODE_ID'] = String(element.TRAVEL_MODE_ID)
                if (element.TRAVEL_MODE_NAME !== undefined && element.TRAVEL_MODE_NAME !== null) travel['TRAVEL_MODE_NAME'] = String(element.TRAVEL_MODE_NAME)
            }
            travel['APPROX_EXPENDITURE'] = element.APPROX_EXPENDITURE
            travel['TRAVEL_START_DATE'] = element.TRAVEL_START_DATE
            travel['TRAVEL_END_DATE'] = element.TRAVEL_END_DATE
            travel['COMMENT'] = element.COMMENT
            travel['STATUS_CODE'] = 0
            travel['USER_NAME'] = data.USER_NAME
            travel['TRAVEL_NAME_CODE'] = data.CODE
            travel['CODE'] = element.CODE
            let travelPermission = await this.REQUESTTRAVELPERMISSIONRepository.update(element.CODE, travel)
            if (element.Document && element.Document.length != 0) {
                // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
                await Promise.all((element.Document).map(async (element) => {
                    let trano = data.TRAN_NO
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

                            response.type = matches[1];

                            response.data = Buffer.from(matches[2], 'base64');
                            // const ext = mime.extension(response.type);

                            // base64 encoded data doesn't contain commas
                            let mimeType = value.toString().match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0].split("/");

                            const buffer = Buffer.from(matches[2]);
                            const file_size = (buffer.length / 1e+6).toString();
                            const file_name = uniqueFileId();
                            const file_path: string = `upload/${data.TRAN_NO}/${file_name}.${mimeType[1]}`;
                            fs.writeFile(file_path, response.data, 'base64', function (err) {
                                if (err) throw err
                            })

                            let document = new REQUESTTRAVELPERMISSIONATTACH()
                            document['TRAN_NO'] = Number(travel.TRAN_NO)
                            document['DOC_CODE'] = Number(key)
                            document['ATTACH_PATH'] = file_path
                            document['TRAVEL_CODE'] = element.CODE
                            document['STATUS_CODE'] = 0
                            document['USER_NAME'] = data.USER_NAME

                            const doc = await this.REQUESTTRAVELPERMISSIONATTACHRepository.save(document)
                        } else {
                            response.type = matches[1];
                            response.data = Buffer.from(matches[2], 'base64');
                            // const ext = mime.extension(response.type);
                            // base64 encoded data doesn't contain commas
                            let mimeType = value.toString().match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0].split("/");

                            const buffer = Buffer.from(matches[2]);
                            const file_size = (buffer.length / 1e+6).toString();
                            const file_name = uniqueFileId();
                            const file_path: string = `upload/${trano}/${file_name}.${mimeType[1]}`;
                            fs.writeFile(file_path, response.data, 'base64', function (err) {
                                if (err) throw err
                            })

                            let data1 = await this.REQUESTTRAVELPERMISSIONATTACHRepository.createQueryBuilder("doc")
                                .update(REQUESTTRAVELPERMISSIONATTACH)
                                .set({
                                    ATTACH_PATH: file_path
                                })
                                .where("TRAN_NO = :TRAN_NO", { TRAN_NO: trano })
                                .andWhere("DOC_CODE=:DOC_CODE", { DOC_CODE: Number(key) })
                                .execute();
                            if (data1.affected == 0) {
                                let document = new REQUESTTRAVELPERMISSIONATTACH()
                                document['TRAN_NO'] = Number(travel.TRAN_NO)
                                document['DOC_CODE'] = Number(key)
                                document['ATTACH_PATH'] = file_path
                                document['TRAVEL_CODE'] = element.CODE
                                document['STATUS_CODE'] = 0
                                document['USER_NAME'] = data.USER_NAME
                            }
                        }


                    }
                }));
            }
        }));
    }

    async gettraveldata(CODE) {
        let data = await this.TRAVELPLANAMERepository.createQueryBuilder("travel")
            .leftJoinAndSelect("travel.travelName", "travelName")
            .leftJoinAndSelect("travel.travelID", "travelID")
            // .leftJoinAndSelect("travelName.travelMode", "travelMode")
            .leftJoinAndSelect("travelName.travelAttach", "travelAttach")
            .leftJoinAndSelect("travel.travelPermission", "travelPermission")
            .leftJoinAndSelect("travel.tabletravelattach", "tabletravelattach")
            .leftJoinAndSelect("tabletravelattach.tabletravelAttachDoc", "tabletravelAttachDoc")
            .where("travel.CODE =:CODE", { CODE: Number(CODE.CODE) })
            .getMany()
        return data
    }
    // as actual travel attachment 
    async getasactualtravelAttach() {
        const data = await this.ASACTUALTRAVELESTIMATEATTACHRepository
            .createQueryBuilder('A')
            .leftJoin(
                'ASACTUALTRAVELESTIMATE',
                'E',
                'A.TRAN_NO = E.TRAN_NO',
            )
            .select([
                'A.TRAN_NO',
                'A.ATTACH_PATH',
            ])
            .where('A.STATUS_CODE = :statusCode', {
                statusCode: 0,
            })
            .getRawMany();

        return data;
    }

    // gettraveldata(TRAN_NO) {
    //     // let data = this.REQUESTTRAVELPERMISSIONRepository.find(

    //     return this.REQUESTTRAVELPERMISSIONRepository.createQueryBuilder("item")
    //         .leftJoinAndSelect("item.travelTran", "travelTran")
    //         .leftJoinAndSelect("item.travelMode", "travelMode")
    //         // .leftJoinAndSelect("item.travelAttachTran", "travelAttachTran")
    //         .innerJoinAndSelect("travelTran.tranType", "tranType")
    //         .innerJoinAndSelect("travelTran.department", "department")
    //         .innerJoinAndSelect("travelTran.scheme", "scheme")
    //         .innerJoinAndSelect("travelTran.funAjency", "funAjency")
    //         .where({ 'TRAN_NO': TRAN_NO })
    //         .getMany()
    //     //     TRAN_NO,{
    //     //     relations:['travelTran','travelTran.tranType', 'travelTran.department', 'travelTran.scheme', 'travelTran.funAjency','travelMode','travelAttachTran']
    //     // });
    //     // return data


    // }

    //status code 0 datatable api

    async statusCodeZeroData(options: PaginationOptionsInterface,): Promise<Pagination<TRAVELPLANAME[]>> {
        var object = {}
        object['STATUS_CODE'] = 0
        object['CHANNEL_APPROVAL_ALLOCATION'] = 0
        object['HOD_APPROVAL'] = 1
        object['DEPARTMENT_TABLE_ALLOCATION_STATUS'] = 0
        const [data, recordsTotal] = await this.TRAVELPLANAMERepository.findAndCount({
            relations: ['travelName', 'travelNameTran', 'travelName.travelTran',
                //  'travelName.travelMode', 
                'travelNameTran.tranType', 'travelNameTran.department', 'travelNameTran.scheme', 'travelNameTran.funAjency'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });
        return new Pagination<TRAVELPLANAME[]>({
            data,
            recordsTotal,
        });
    }

    async statusCodeZeroDataDept(options: PaginationOptionsInterface,): Promise<Pagination<TRAVELPLANAME[]>> {
        var object = {}
        object['STATUS_CODE'] = 0
        object['CHANNEL_APPROVAL_ALLOCATION'] = 0
        object['HOD_APPROVAL'] = 1

        const [data, recordsTotal] = await this.TRAVELPLANAMERepository.createQueryBuilder('travel')
            .leftJoinAndSelect("travel.travelName", "travelName")
            .leftJoinAndSelect("travel.travelNameTran", "travelNameTran")
            .leftJoinAndSelect("travelName.travelTran", "travelTran")
            // .leftJoinAndSelect("travelName.travelMode", "travelMode")
            .leftJoinAndSelect("travelNameTran.tranType", "tranType")
            .leftJoinAndSelect("travelNameTran.department", "department")
            .leftJoinAndSelect("travelNameTran.scheme", "scheme")
            .leftJoinAndSelect("travelNameTran.funAjency", "funAjency")
            .take(options.limit)
            .skip(options.page)
            // NEW: also the requests the Superintendent (9) rejected: STATUS 2 + CHANNEL_APPROVAL_ALLOCATION 2 (HOD approved) come back to the Clerk
            .where(new Brackets(q => q
                .where('travel.STATUS_CODE = 0 AND travel.CHANNEL_APPROVAL_ALLOCATION = 0 AND travel.HOD_APPROVAL = 1')
                .orWhere('travel.STATUS_CODE = 2 AND travel.CHANNEL_APPROVAL_ALLOCATION = 2 AND travel.HOD_APPROVAL = 1')))
            .andWhere("travel.DEPARTMENT_ALLOCATED_TABLE =:filter", { filter: options.filterData })
            .orderBy('travel.CODE', 'DESC')
            .getManyAndCount()
        return new Pagination<TRAVELPLANAME[]>({
            data,
            recordsTotal,
        });
    }

    async statusCodeZeroDataDept1(options: PaginationOptionsInterface): Promise<Pagination<TRAVELPLANAME[]>> {
        var object = {}
        object['STATUS_CODE'] = 0
        object['CHANNEL_APPROVAL_ALLOCATION'] = 0
        object['HOD_APPROVAL'] = 1

        const [data, recordsTotal] = await this.TRAVELPLANAMERepository.createQueryBuilder('travel')
            .leftJoinAndSelect("travel.travelName", "travelName")
            .leftJoinAndSelect("travel.travelNameTran", "travelNameTran")
            .leftJoinAndSelect("travelName.travelTran", "travelTran")
            .leftJoinAndSelect("travelNameTran.tranType", "tranType")
            .leftJoinAndSelect("travelNameTran.department", "department")
            .leftJoinAndSelect("travelNameTran.scheme", "scheme")
            .leftJoinAndSelect("travelNameTran.funAjency", "funAjency")
            .take(options.limit)
            .skip(options.page)
            .where(object)
            .orderBy('travel.CODE', 'DESC')
            .getManyAndCount();
        return new Pagination<TRAVELPLANAME[]>({
            data,
            recordsTotal,
        });
    }

    async statusCodeZeroDataHOD(options: PaginationOptionsInterface,): Promise<Pagination<TRAVELPLANAME[]>> {
        var object = {}
        object['STATUS_CODE'] = 0
        object['HOD_APPROVAL'] = 0
        const [data, recordsTotal] = await this.TRAVELPLANAMERepository.findAndCount({
            relations: ['travelName', 'travelNameTran', 'travelName.travelTran',
                // 'travelName.travelMode',
                'travelNameTran.tranType', 'travelNameTran.department', 'travelNameTran.scheme', 'travelNameTran.funAjency'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });
        return new Pagination<TRAVELPLANAME[]>({
            data,
            recordsTotal,
        });
    }
    async statusCodeZeroDataHODnew(options: PaginationOptionsInterface,): Promise<Pagination<TRAVELPLANAME[]>> {
        var object = {}
        object['STATUS_CODE'] = 0
        object['HOD_APPROVAL'] = 0
        let [data, recordsTotal] = await this.TRAVELPLANAMERepository.findAndCount({
            relations: ['travelName', 'travelNameTran', 'travelName.travelTran',
                //  'travelName.travelMode',
                'travelNameTran.tranType', 'travelNameTran.department', 'travelNameTran.scheme', 'travelNameTran.funAjency'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });

        let newdata = []
        let count = 0
        if (data.length != 0) {
            for (let i = 0; i <= data.length - 1; i++) {
                // console.log("data[i].travelNameTran['DEPT_CODE']", data[i].travelNameTran)
                if (options.filterData == data[i].travelNameTran['DEPT_CODE']) {
                    newdata.push(data[i])
                    count++
                }
            }
            data = newdata
            recordsTotal = count
        }

        return new Pagination<TRAVELPLANAME[]>({
            data,
            recordsTotal,
        });
    }

    async statusCodeZeroDataChannel(options: PaginationOptionsInterface,): Promise<Pagination<TRAVELPLANAME[]>> {
        var object = {}
        let [data, recordsTotal] = await this.TRAVELPLANAMERepository.findAndCount({
            relations: ['travelName', 'travelNameTran', 'travelName.travelTran',
                'travelNameTran.tranType', 'travelNameTran.department', 'travelNameTran.scheme', 'travelNameTran.funAjency', 'travelID'],
            take: options.limit,
            skip: options.page,
            where: {
                'CHANNEL_APPROVAL_ALLOCATION': 1
            },
            order: { CODE: 'DESC' }
        });
        let count = 0
        let newData = []
        if (data.length != 0) {
            for (let i = 0; i <= data.length - 1; i++) {
                if (data[i].STATUS_CODE == 0 || data[i].STATUS_CODE == 2) {
                    newData.push(data[i])
                    count++
                }
            }
        }

        data = newData
        recordsTotal = count
        return new Pagination<TRAVELPLANAME[]>({
            data,
            recordsTotal,
        });
    }
    async statusCodeZeroDataEMP(options: PaginationOptionsInterface,): Promise<Pagination<TRAVELPLANAME[]>> {
        var object = {}
        object['STATUS_CODE'] = 0
        object['EMP_CODE'] = options.filterData
        object['CHANNEL_APPROVAL_ALLOCATION'] = 0
        // NEW: a request rejected by HOD (HOD_APPROVAL=2) belongs to the 'Rejected Travel Permission' list, not here
        object['HOD_APPROVAL'] = In([0, 1])
        const [data, recordsTotal] = await this.TRAVELPLANAMERepository.findAndCount({
            relations: ['travelName', 'travelNameTran', 'travelName.travelTran',
                //  'travelName.travelMode', 
                'travelNameTran.tranType', 'travelNameTran.department', 'travelNameTran.scheme', 'travelNameTran.funAjency', 'travelID'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });
        return new Pagination<TRAVELPLANAME[]>({
            data,
            recordsTotal,
        });
    }
    async statusCodeTwoData(options: PaginationOptionsInterface,): Promise<Pagination<TRAVELPLANAME[]>> {
        var object = {}
        object['STATUS_CODE'] = 2
        const [data, recordsTotal] = await this.TRAVELPLANAMERepository.findAndCount({
            relations: ['travelName', 'travelNameTran', 'travelName.travelTran',
                // 'travelName.travelMode',
                'travelNameTran.tranType', 'travelNameTran.department', 'travelNameTran.scheme', 'travelNameTran.funAjency'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });
        return new Pagination<TRAVELPLANAME[]>({
            data,
            recordsTotal,
        });
    }
    async statusCodeTwoDataEMP(options: PaginationOptionsInterface,): Promise<Pagination<TRAVELPLANAME[]>> {
        var object = {}
        object['HOD_APPROVAL'] = 2
        // object['STATUS_CODE'] = 0
        object['EMP_CODE'] = options.filterData

        const [data, recordsTotal] = await this.TRAVELPLANAMERepository.findAndCount({
            relations: ['travelName', 'travelNameTran', 'travelName.travelTran',
                // 'travelName.travelMode',
                'travelNameTran.tranType', 'travelNameTran.department', 'travelNameTran.scheme', 'travelNameTran.funAjency'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });
        return new Pagination<TRAVELPLANAME[]>({
            data,
            recordsTotal,
        });
    }
    async statusCodeTwoDataTable(options: PaginationOptionsInterface,): Promise<Pagination<TRAVELPLANAME[]>> {
        var object = {}

        object['STATUS_CODE'] = 2
        object['CHANNEL_APPROVAL_ALLOCATION'] = 2
        object['DEPARTMENT_ALLOCATED_TABLE'] = options.filterData;


        const [data, recordsTotal] = await this.TRAVELPLANAMERepository.findAndCount({
            relations: ['travelName', 'travelNameTran', 'travelName.travelTran',
                //  'travelName.travelMode',
                'travelNameTran.tranType', 'travelNameTran.department', 'travelNameTran.scheme', 'travelNameTran.funAjency'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });
        return new Pagination<TRAVELPLANAME[]>({
            data,
            recordsTotal,
        });
    }

    async statusCodeTwoDataHOD(options: PaginationOptionsInterface,): Promise<Pagination<TRAVELPLANAME[]>> {
        var object = {}
        object['CHANNEL_APPROVAL_ALLOCATION'] = 2
        // object['STATUS_CODE'] = 0
        // object['DEPT_CODE'] = options.filterData

        const [data, recordsTotal] = await this.TRAVELPLANAMERepository.createQueryBuilder('travel')
            .leftJoinAndSelect('travel.travelName', 'travelName')
            .leftJoinAndSelect('travel.travelNameTran', 'travelNameTran')
            .leftJoinAndSelect('travelName.travelTran', 'travelTran')
            // .leftJoinAndSelect('travelName.travelMode', 'travelMode')
            .leftJoinAndSelect('travelNameTran.tranType', 'tranType')
            .leftJoinAndSelect('travelNameTran.department', 'department')
            .leftJoinAndSelect('travelNameTran.scheme', 'scheme')
            .leftJoinAndSelect('travelNameTran.funAjency', 'funAjency')
            .leftJoinAndSelect('travel.travelPermission', 'travelPermission')
            .take(options.limit)
            .skip(options.page)
            .where(object)
            .andWhere("travelNameTran.DEPT_CODE =:filter", { filter: options.filterData })
            .orderBy('travel.CODE', 'DESC')
            .getManyAndCount()

        return new Pagination<TRAVELPLANAME[]>({
            data,
            recordsTotal,
        });
    }

    async statusCodeOneData(options: PaginationOptionsInterface,): Promise<Pagination<TRAVELPLANAME[]>> {
        var object = {}
        object['STATUS_CODE'] = 1
        const [data, recordsTotal] = await this.TRAVELPLANAMERepository.findAndCount({
            relations: ['travelName', 'travelNameTran', 'travelName.travelTran',
                // 'travelName.travelMode',
                'travelNameTran.tranType', 'travelNameTran.department', 'travelNameTran.scheme', 'travelNameTran.funAjency'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });
        return new Pagination<TRAVELPLANAME[]>({
            data,
            recordsTotal,
        });
    }

    async statusCodeOneDataas(options: PaginationOptionsInterface,): Promise<Pagination<TRAVELPLANAME[]>> {
        var object = {}
        object['STATUS_CODE'] = 1

        const [data, recordsTotal] = await this.TRAVELPLANAMERepository.createQueryBuilder('travel')
            .leftJoinAndSelect('travel.travelName', 'travelName')
            .leftJoinAndSelect('travel.travelNameTran', 'travelNameTran')
            .leftJoinAndSelect('travelName.travelTran', 'travelTran')
            // .leftJoinAndSelect('travelName.travelMode', 'travelMode')
            .leftJoinAndSelect('travelNameTran.tranType', 'tranType')
            .leftJoinAndSelect('travelNameTran.department', 'department')
            .leftJoinAndSelect('travelNameTran.scheme', 'scheme')
            .leftJoinAndSelect('travelNameTran.funAjency', 'funAjency')
            .leftJoinAndSelect('travel.travelPermission', 'travelPermission')
            .take(options.limit)
            .skip(options.page)
            .where(object)
            .andWhere("travelNameTran.DEPT_CODE =:filter", { filter: options.filterData })
            .andWhere("travelPermission.HOD_APPROVAL =:chart", { chart: 0 })
            .orderBy('travel.CODE', 'DESC')
            .getManyAndCount()


        return new Pagination<TRAVELPLANAME[]>({
            data,
            recordsTotal,
        });

    }

    async statusCodeOneDataasfinance(options: PaginationOptionsInterface,): Promise<Pagination<TRAVELPLANAME[]>> {
        var object = {}
        object['STATUS_CODE'] = 1

        const [data, recordsTotal] = await this.TRAVELPLANAMERepository.createQueryBuilder('travel')
            .leftJoinAndSelect('travel.travelName', 'travelName')
            .leftJoinAndSelect('travel.travelNameTran', 'travelNameTran')
            .leftJoinAndSelect('travelName.travelTran', 'travelTran')
            // .leftJoinAndSelect('travelName.travelMode', 'travelMode')
            .leftJoinAndSelect('travelNameTran.tranType', 'tranType')
            .leftJoinAndSelect('travelNameTran.department', 'department')
            .leftJoinAndSelect('travelNameTran.scheme', 'scheme')
            .leftJoinAndSelect('travelNameTran.funAjency', 'funAjency')
            .leftJoinAndSelect('travel.travelPermission', 'travelPermission')
            .take(options.limit)
            .skip(options.page)
            .where(object)
            .andWhere("travelPermission.IS_APPROVED_FINANCE =:finance", { finance: 0 })
            .andWhere("travelPermission.HOD_APPROVAL =:chart", { chart: 1 })
            .orderBy('travel.CODE', 'DESC')
            .getManyAndCount()


        return new Pagination<TRAVELPLANAME[]>({
            data,
            recordsTotal,
        });

    }

    async statusCodeOneDataasactual(options: PaginationOptionsInterface,): Promise<Pagination1<ASACTUALTRAVELESTIMATE[]>> {
        var object = {}
        object['STATUS_CODE'] = 1
        object['IS_APPROVED_FINANCE'] = 1
        const [data, recordsTotal] = await this.ASACTUALTRAVELESTIMATERepository.findAndCount({
            relations: ['estTravelTranNo', 'estTravelTranNo.tranType', 'estTravelTranNo.department', 'estTravelTranNo.scheme', 'estTravelTranNo.funAjency'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });
        return new Pagination1<ASACTUALTRAVELESTIMATE[]>({
            data,
            recordsTotal,
        });
    }

    async statusCodeOneDataEMP(options: PaginationOptionsInterface,): Promise<Pagination<TRAVELPLANAME[]>> {
        var object = {}
        object['STATUS_CODE'] = 1
        object['EMP_CODE'] = options.filterData

        const [data, recordsTotal] = await this.TRAVELPLANAMERepository.findAndCount({
            relations: ['travelName', 'travelNameTran', 'travelName.travelTran',
                // 'travelName.travelMode',
                'travelNameTran.tranType', 'travelNameTran.department', 'travelNameTran.scheme', 'travelNameTran.funAjency'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });
        return new Pagination<TRAVELPLANAME[]>({
            data,
            recordsTotal,
        });
    }

    //update in REQUESTTRAVELPERMISSION table
    async update(data) {
        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((data.TravelData).map(async (element) => {
            let date = new Date()
            let travel = new TRAVELPLANAME()
            travel['DEPARTMENT_TABLE_ALLOCATION_DATE'] = date
            travel['DEPARTMENT_ALLOCATED_TABLE'] = data.DEPARTMENT_ALLOCATED_TABLE
            travel['DEPARTMENT_TABLE_ALLOCATION_STATUS'] = data.DEPARTMENT_TABLE_ALLOCATION_STATUS
            travel['DEPT_COMMENT'] = data.DEPT_COMMENT
            travel['USER_CODE'] = data.USER_CODE
            travel['USER_NAME'] = data.USER_NAME
            let updateTravel = await this.TRAVELPLANAMERepository.update({ CODE: data.CODE }, travel)

        }));


    }
    async updatetable(data) {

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

        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((data.TravelData).map(async (element) => {
            let date = new Date()
            let travel = new TRAVELPLANAME()
            travel['CHANNEL_APPROVAL_ALLOCATION_DATE'] = date
            travel['CHANNEL_APPROVAL_ALLOCATION'] = data.CHANNEL_APPROVAL_ALLOCATION
            travel['TABLE_COMMENT'] = data.TABLE_COMMENT
            travel['USER_CODE'] = data.USER_CODE
            travel['USER_NAME'] = data.USER_NAME
            travel['TABLE_NAME'] = data.TABLE_NAME
            // travel['STATUS_CODE'] = data.STATUS_CODE

            let updateTravel = await this.TRAVELPLANAMERepository.update({ CODE: data.CODE }, travel)
            // NEW: a request returned by the Superintendent (STATUS 2) and forwarded again by the Clerk goes back to the channel as pending
            // (and if the Clerk rejects it instead, it becomes a normal Clerk rejection: STATUS 0 + CHANNEL_APPROVAL_ALLOCATION 2)
            if (Number(data.CHANNEL_APPROVAL_ALLOCATION) === 1 || Number(data.CHANNEL_APPROVAL_ALLOCATION) === 2) {
                await this.TRAVELPLANAMERepository.update({ CODE: data.CODE, STATUS_CODE: 2 }, { STATUS_CODE: 0 })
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
                    const file_path: string = `upload/${data.TRAN_NO}/${file_name}_tableTravelLetter.${mimeType[1]}`;
                    fs.writeFile(file_path, response.data, 'base64', function (err) {
                        if (err) throw err
                    })


                    let document = new TRNPMSPROPOSALTABLETRAVELATTACH()
                    document['TRAVELID'] = data.CODE
                    document['DOC_CODE'] = Number(key)
                    document['ATTACH_PATH'] = file_path
                    document['STATUS_CODE'] = 0
                    document['USER_NAME'] = data.USER_NAME

                    const doc = this.TRNPMSPROPOSALTABLETRAVELATTACHRepository.insert(document)
                }
            });

        }));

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

    async updateHOD(data) {
        var object = {}
        object['EmpRoleID'] = 6
        let userdata = await this.MSTEMPROLEDEFINERepository.createQueryBuilder('user')
            .leftJoinAndSelect('user.empRole', 'empRole')
            .leftJoinAndSelect('user.employeeid', 'employeeid')
            .leftJoinAndSelect('employeeid.table', 'table')
            .where(object)
            .andWhere("table.CODE = :code", { code: data.AGENCY_CODE })
            .getOne()

        let userdata1 = await this.proposalRepository.findOne({
            relations: ['emp', 'department', 'funAjency'],
            where: {
                TRAN_NO: data.TRAN_NO
            }
        })

        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((data.TravelData).map(async (element) => {
            let date = new Date()
            let data1 = await this.TRAVELPLANAMERepository.createQueryBuilder("tavel")
                .update(TRAVELPLANAME)
                // .set({
                //     HOD_APPROVAL_DATE: date,
                //     HOD_APPROVAL: data.HOD_APPROVAL,
                //     HOD_COMMENT: data.HOD_COMMENT,
                //     DEPARTMENT_ALLOCATED_TABLE: userdata.employeeid['EMP_CODE']
                // })
                .set({
                    HOD_APPROVAL_DATE: date,
                    HOD_APPROVAL: data.HOD_APPROVAL,
                    HOD_COMMENT: data.HOD_COMMENT,
                    DEPARTMENT_ALLOCATED_TABLE: userdata.employeeid['EMP_CODE'],
                    CHANNEL_APPROVAL_ALLOCATION: 0
                })
                .where("CODE = :CODE", { CODE: data.CODE })
                .execute();
        }));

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
            //     res.render('', data1)
            // });

            // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata.employeeid['EMAIL'])

        } else {

            // const filePathName = path.resolve(__dirname, './template/hodrejectedemail.ejs');
            // const htmlString = fs.readFileSync(filePathName).toString();

            // const ejsData = await ejs.render(htmlString, data1, function (res, req) {
            //     res.render('', data1)
            // });

            // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata1.emp['EMAIL'])
        }
    }

    //insert into TRNTRAVELPERMISSIONCHANNEL table
    async insertIntoTravelChannel(data) {
        let result = await this.docflowRepository.find({
            where: {
                ROLE_ID: MoreThan(data.role)
            }
        })
        if (result.length != 0) {
            let travelChannel = new TRNTRAVELPERMISSIONCHANNEL()
            travelChannel['TRAN_NO'] = data.TRAN_NO
            travelChannel['EMP_CODE'] = data.EMP_CODE
            travelChannel['TRAVEL_PERMISSION_ID'] = data.TRAVEL_PERMISSION_ID
            travelChannel['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
            travelChannel['DATE'] = data.DATE
            travelChannel['STATUS_CODE'] = 0
            const add = await this.TRNTRAVELPERMISSIONCHANNELRepository.insert(travelChannel);
        } else {
            let data1 = await this.REQUESTTRAVELPERMISSIONRepository.createQueryBuilder("proposal")
                .update(REQUESTTRAVELPERMISSION)
                .set({
                    STATUS_CODE: 1
                })
                .where("TRAN_NO = :TRAN_NO", { TRAN_NO: data.TRAN_NO })
                .execute();
            let travelChannel = new TRNTRAVELPERMISSIONCHANNEL()
            travelChannel['TRAN_NO'] = data.TRAN_NO
            travelChannel['EMP_CODE'] = data.EMP_CODE
            travelChannel['TRAVEL_PERMISSION_ID'] = data.TRAVEL_PERMISSION_ID
            travelChannel['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
            travelChannel['DATE'] = data.DATE
            travelChannel['STATUS_CODE'] = 0
            const add = await this.TRNTRAVELPERMISSIONCHANNELRepository.insert(travelChannel);
        }
        return data;
    }

    //insert into estimate travel with attachment
    async insertEstimateTravel(data) {
        let date = new Date()
        const estYear = await currentProjectYear(this.proposalRepository, Number(data.TRAN_NO)); // NEW
        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((data.array).map(async (element) => {
            console.log("Element:", element)
            let travel = new ASACTUALTRAVELESTIMATE()
            travel['TRAN_NO'] = data.TRAN_NO
            travel['PROJECT_YEAR'] = estYear // NEW
            travel['DATE'] = data.DATE
            travel['TRAVEL_PERMISSION_ID'] = data.TRAVEL_PERMISSION_ID
            travel['TRAVEL_FROM'] = element.TRAVEL_FROM
            travel['TRAVEL_TO'] = element.TRAVEL_TO
            travel['TRAVEL_MODE_ID'] = element.TRAVEL_MODE_ID
            travel['TRAVEL_MODE_NAME'] = element.TRAVEL_MODE_NAME
            travel['ACTUAL_EXPENDITURE'] = element.ACTUAL_EXPENDITURE
            travel['TRAVEL_START_DATE'] = element.TRAVEL_START_DATE
            travel['TRAVEL_END_DATE'] = element.TRAVEL_END_DATE
            travel['ITEM_HEAD_CODE'] = data.ITEM_HEAD_CODE
            travel['ITEM_SUB_HEAD_CODE'] = data.ITEM_SUB_HEAD_CODE
            travel['ITEM_TYPE'] = data.ITEM_TYPE
            travel['COMMENT'] = element.COMMENT
            travel['STATUS_CODE'] = 0
            travel['HOD_APPROVAL'] = 0
            travel['IS_APPROVED_FINANCE'] = 0
            travel['USER_NAME'] = data.USER_NAME
            // NEW (duplicate guard): the same actual travel (same project, request, route and amount) was saved twice when it was submitted again
            // (project 7: two identical Rs 25,000 rows -> the UC/statement showed 50,000). An identical row is not inserted a second time.
            const sameActual = await this.ASACTUALTRAVELESTIMATERepository.findOne({
                where: {
                    TRAN_NO: data.TRAN_NO,
                    TRAVEL_PERMISSION_ID: data.TRAVEL_PERMISSION_ID,
                    TRAVEL_FROM: element.TRAVEL_FROM,
                    TRAVEL_TO: element.TRAVEL_TO,
                    ACTUAL_EXPENDITURE: element.ACTUAL_EXPENDITURE,
                } as any
            });
            if (sameActual) { return; }
            let travelEstimate = await this.ASACTUALTRAVELESTIMATERepository.insert(travel)
            // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
            await Promise.all((element.Document).map(async (element) => {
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
                    const file_path: string = `upload/${data.TRAN_NO}/${file_name}.${mimeType[1]}`;
                    fs.writeFile(file_path, response.data, 'base64', function (err) {
                        if (err) throw err
                    })

                    let document = new ASACTUALTRAVELESTIMATEATTACH()
                    document['TRAN_NO'] = data.TRAN_NO
                    document['DOC_CODE'] = Number(key)
                    document['ATTACH_PATH'] = file_path
                    document['STATUS_CODE'] = 0
                    document['USER_NAME'] = data.USER_NAME

                    const doc = await this.ASACTUALTRAVELESTIMATEATTACHRepository.insert(document)
                }
            }));
        }));
    }

    // NEW: the actual travel rows are created automatically when the travel permission is fully approved (see approve()), so the
    // PI screen opens in "Update" mode. insertEstimateTravel only inserts (it would duplicate), and the screen's Update button
    // used to call /proposal/update (proposal edit API) which failed with "delgriddata is not iterable".
    // Existing rows (CODE of the actual row, same permission and project, not yet approved by finance) are updated in place and sent
    // back to HOD (HOD_APPROVAL 0, like the normal Submit does); rows without CODE are new and are inserted as before.
    async updateEstimateTravel(data) {
        const tranNo = Number(data?.TRAN_NO);
        const permId = Number(data?.TRAVEL_PERMISSION_ID);
        if (!Number.isFinite(tranNo) || !Number.isFinite(permId) || !Array.isArray(data?.array)) {
            throw new BadRequestException('TRAN_NO, TRAVEL_PERMISSION_ID and array are required');
        }
        const newRows = [];
        for (const element of data.array) {
            const rowCode = Number(element?.CODE);
            const existing = Number.isFinite(rowCode) && element?.CODE !== null && element?.CODE !== ''
                ? await this.ASACTUALTRAVELESTIMATERepository.findOne({ where: { CODE: rowCode, TRAN_NO: tranNo, TRAVEL_PERMISSION_ID: permId } })
                : null;
            if (!existing) { newRows.push({ ...element, Document: element?.Document || [] }); continue; }
            if (Number(existing.IS_APPROVED_FINANCE) === 1) { continue; } // already approved by finance: never changed
            assertYearOpen(recordYear(existing), await currentProjectYear(this.proposalRepository, tranNo)); // NEW: closed year is frozen
            await this.ASACTUALTRAVELESTIMATERepository.update({ CODE: existing.CODE }, {
                TRAVEL_FROM: element.TRAVEL_FROM,
                TRAVEL_TO: element.TRAVEL_TO,
                TRAVEL_MODE_ID: element.TRAVEL_MODE_ID,
                TRAVEL_MODE_NAME: element.TRAVEL_MODE_NAME,
                ACTUAL_EXPENDITURE: element.ACTUAL_EXPENDITURE,
                TRAVEL_START_DATE: element.TRAVEL_START_DATE,
                TRAVEL_END_DATE: element.TRAVEL_END_DATE,
                COMMENT: element.COMMENT,
                STATUS_CODE: 0,
                HOD_APPROVAL: 0,
                IS_APPROVED_FINANCE: 0,
                USER_NAME: data.USER_NAME,
            } as any);
            // new base64 documents only (existing attachments are kept)
            for (const docElement of (element.Document || [])) {
                for (const [key, value] of Object.entries(docElement || {})) {
                    const matches = value ? value.toString().match(/^data:(.+);base64,(.+)$/) : null;
                    if (!matches || matches.length !== 3) { continue; }
                    if (!fs.existsSync(`upload/${tranNo}`)) { fs.mkdirSync(`upload/${tranNo}`, { recursive: true }); }
                    const mimeType = value.toString().match(/[^:]\w+\/[\w-+\d.]+(?=;|,)/)[0].split('/');
                    const file_path = `upload/${tranNo}/${uniqueFileId()}.${mimeType[1]}`;
                    await fs.promises.writeFile(file_path, Buffer.from(matches[2], 'base64'));
                    const document = new ASACTUALTRAVELESTIMATEATTACH();
                    document['TRAN_NO'] = tranNo;
                    document['DOC_CODE'] = Number(key);
                    document['ATTACH_PATH'] = file_path;
                    document['STATUS_CODE'] = 0;
                    document['USER_NAME'] = data.USER_NAME;
                    await this.ASACTUALTRAVELESTIMATEATTACHRepository.insert(document);
                }
            }
        }
        if (newRows.length) {
            await this.insertEstimateTravel({ ...data, array: newRows });
        }
        return true;
    }

    async getChannelApproveData(resdata) {
        // return this.service.getChannelApproveData(TRAN_NO);
        let data = await this.TRNTRAVELPERMISSIONCHANNELRepository.find({
            where: { TRAN_NO: resdata.TRAN_NO, TRAVEL_PERMISSION_ID: resdata.TRAVEL_PERMISSION_ID }
            //  order: {

            //     CODE: "DESC"

            // }
        });
        return data
    }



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
            let newaddData = await this.checkChannelRepository.find({
                where: {
                    TRAN_NO: data.TRAN_NO,
                    TRAN_TYPE_CODE: 4,
                    TRAVEL_CODE: data.CODE
                }
            })
            if (newaddData.length == 0) {
                let Channel = new CHECKCHANNELPRIORITY();
                Channel['TRAN_NO'] = data.TRAN_NO
                Channel['APPROVED_LAST_PRIORITY'] = data.APPROVED_LAST_PRIORITY
                Channel['TRAN_TYPE_CODE'] = data.TRAN_TYPE_CODE
                Channel['STATUS_CODE'] = 0
                Channel['TRAVEL_CODE'] = data.CODE
                const addData = await this.checkChannelRepository.insert(Channel);

            } else {
                if (data.APPROVED_LAST_PRIORITY != null && data.APPROVED_LAST_PRIORITY !== '') {
                    let data1 = await this.checkChannelRepository.createQueryBuilder("priority")
                        .update(CHECKCHANNELPRIORITY)
                        .set({
                            APPROVED_LAST_PRIORITY: data.APPROVED_LAST_PRIORITY
                        })
                        .where("CODE = :CODE", { CODE: newaddData[0].CODE })
                        .execute();
                }
            }

            let proposalChannel = new TRNTRAVELPERMISSIONCHANNEL();
            proposalChannel['TRAN_NO'] = data.TRAN_NO
            proposalChannel['EMP_CODE'] = data.EMP_CODE
            proposalChannel['Priority'] = data.Priority
            proposalChannel['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
            proposalChannel['EMP_NAME'] = data.EMP_NAME
            proposalChannel['CHANN_COMMENT'] = data.CHANN_COMMENT
            proposalChannel['TRAVEL_PERMISSION_ID'] = data.CODE
            proposalChannel['DATE'] = data.DATE
            proposalChannel['STATUS_CODE'] = 1

            const add = await this.TRNTRAVELPERMISSIONCHANNELRepository.insert(proposalChannel);

            var object = {}

            let userdata = await this.MSTEMPROLEDEFINERepository.createQueryBuilder('user')
                .leftJoinAndSelect('user.employeeid', 'employeeid')
                .where("user.EmpRoleID = :code", { code: 10 })
                .getOne()
            console.log(__dirname)
            // const filePathName = path.resolve(__dirname, './template/superintendentapprovedemail.ejs');
            // const htmlString = fs.readFileSync(filePathName).toString();

            // const ejsData = await ejs.render(htmlString, data2, function (res, req) {
            //     res.render('', data2)
            // });
            // this._MailService.sendMail(ejsData, data.SENDER_EMAIL, userdata.employeeid['EMAIL'])

        } else {

            // NEW: already fully approved -> refuse a further approval (consistent with the item purchase flow)
            const curPlan = await this.TRAVELPLANAMERepository.findOne({ where: { CODE: data.CODE } });
            if (curPlan && Number(curPlan.STATUS_CODE) === 1) {
                throw new BadRequestException('This request is already fully approved.');
            }
            let addData = await this.checkChannelRepository.findOne({
                where: {
                    TRAN_NO: data.TRAN_NO,
                    TRAN_TYPE_CODE: 4,
                    TRAVEL_CODE: data.CODE
                }
            })


            const targetPriority = Number(addData?.APPROVED_LAST_PRIORITY) || 12;
            const isFinalApproval = (addData && addData.APPROVED_LAST_PRIORITY && addData.APPROVED_LAST_PRIORITY == data.Priority) || data.Priority >= targetPriority || (!addData && data.Priority >= 10);

            if (isFinalApproval) {

                let data1 = await this.TRAVELPLANAMERepository.createQueryBuilder("proposal")
                    .update(TRAVELPLANAME)
                    .set({
                        STATUS_CODE: 1
                    })
                    .where("CODE = :CODE", { CODE: data.CODE })
                    .execute();

                let proposalChannel = new TRNTRAVELPERMISSIONCHANNEL();
                proposalChannel['TRAN_NO'] = data.TRAN_NO
                proposalChannel['EMP_CODE'] = data.EMP_CODE
                proposalChannel['Priority'] = data.Priority
                proposalChannel['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
                proposalChannel['EMP_NAME'] = data.EMP_NAME
                proposalChannel['CHANN_COMMENT'] = data.CHANN_COMMENT
                proposalChannel['TRAVEL_PERMISSION_ID'] = data.CODE
                proposalChannel['DATE'] = data.DATE
                proposalChannel['STATUS_CODE'] = 1

                const add = await this.TRNTRAVELPERMISSIONCHANNELRepository.insert(proposalChannel);

                // Forward travel items and attached bills to pgbills123 (Accounts / Finance Section)
                const reqTravelList = await this.REQUESTTRAVELPERMISSIONRepository.find({
                    where: { TRAVEL_NAME_CODE: data.CODE }
                });

                for (const reqItem of reqTravelList) {
                    const existingActual = await this.ASACTUALTRAVELESTIMATERepository.findOne({
                        where: {
                            TRAVEL_PERMISSION_ID: data.CODE,
                            TRAVEL_FROM: reqItem.TRAVEL_FROM,
                            TRAVEL_TO: reqItem.TRAVEL_TO
                        }
                    });
                    if (!existingActual) {
                        const actual = new ASACTUALTRAVELESTIMATE();
                        actual['TRAN_NO'] = data.TRAN_NO;
                        actual['PROJECT_YEAR'] = recordYear(reqItem); // NEW: same project year as the request
                        actual['TRAVEL_PERMISSION_ID'] = data.CODE;
                        actual['DATE'] = reqItem.TRAVEL_START_DATE || new Date().toISOString();
                        actual['TRAVEL_FROM'] = reqItem.TRAVEL_FROM;
                        actual['TRAVEL_TO'] = reqItem.TRAVEL_TO;
                        actual['TRAVEL_MODE_ID'] = Number(reqItem.TRAVEL_MODE_ID) || null;
                        actual['TRAVEL_MODE_NAME'] = reqItem.TRAVEL_MODE_NAME;
                        actual['ACTUAL_EXPENDITURE'] = reqItem.APPROX_EXPENDITURE;
                        actual['TRAVEL_START_DATE'] = reqItem.TRAVEL_START_DATE;
                        actual['TRAVEL_END_DATE'] = reqItem.TRAVEL_END_DATE;
                        actual['COMMENT'] = reqItem.COMMENT;
                        actual['HOD_APPROVAL'] = 1;
                        actual['IS_APPROVED_FINANCE'] = 0; // Pending pgbills123 (Finance) approval
                        actual['STATUS_CODE'] = 0;
                        actual['USER_NAME'] = reqItem.USER_NAME || data.USER_NAME;
                        await this.ASACTUALTRAVELESTIMATERepository.insert(actual);

                        // Also copy attached bills
                        const attachList = await this.REQUESTTRAVELPERMISSIONATTACHRepository.find({
                            where: { TRAVEL_CODE: reqItem.CODE }
                        });
                        for (const att of attachList) {
                            const actualAtt = new ASACTUALTRAVELESTIMATEATTACH();
                            actualAtt['TRAN_NO'] = data.TRAN_NO;
                            actualAtt['DOC_CODE'] = att.DOC_CODE;
                            actualAtt['ATTACH_PATH'] = att.ATTACH_PATH;
                            actualAtt['STATUS_CODE'] = 0;
                            actualAtt['USER_NAME'] = att.USER_NAME;
                            await this.ASACTUALTRAVELESTIMATEATTACHRepository.insert(actualAtt);
                        }
                    }
                }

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
                // NEW: after a higher authority rejected it and the previous officer approved again, the request is pending again (the item flow did
                // this; the travel flow stayed 'rejected' (STATUS 2) although it was moving on)
                await this.TRAVELPLANAMERepository.update({ CODE: data.CODE, STATUS_CODE: 2 }, { STATUS_CODE: 0 })
                let proposalChannel = new TRNTRAVELPERMISSIONCHANNEL();
                proposalChannel['TRAN_NO'] = data.TRAN_NO
                proposalChannel['EMP_CODE'] = data.EMP_CODE
                proposalChannel['Priority'] = data.Priority
                proposalChannel['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
                proposalChannel['EMP_NAME'] = data.EMP_NAME
                proposalChannel['CHANN_COMMENT'] = data.CHANN_COMMENT
                proposalChannel['TRAVEL_PERMISSION_ID'] = data.CODE
                proposalChannel['DATE'] = data.DATE
                proposalChannel['STATUS_CODE'] = 1

                const add = await this.TRNTRAVELPERMISSIONCHANNELRepository.insert(proposalChannel);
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
        return data;
    }

    async reject(data) {



        let result = await this.docflowRepository.find({
            where: {
                ROLE_ID: MoreThan(data.role)
            }
        })


        if (result.length != 0) {

            if (data.Priority == 9) {
                let date = new Date()
                let data1 = await this.TRAVELPLANAMERepository.createQueryBuilder("proposal")
                    .update(TRAVELPLANAME)
                    .set({
                        STATUS_CODE: 2,
                        CHANNEL_APPROVAL_ALLOCATION: 2,
                        CHANNEL_APPROVAL_ALLOCATION_DATE: date
                    })
                    .where("CODE = :CODE", { CODE: data.CODE })
                    .execute();

                let proposalChannel = new TRNTRAVELPERMISSIONCHANNEL();
                proposalChannel['TRAN_NO'] = data.TRAN_NO
                proposalChannel['EMP_CODE'] = data.EMP_CODE
                proposalChannel['Priority'] = data.Priority
                proposalChannel['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
                proposalChannel['EMP_NAME'] = data.EMP_NAME
                proposalChannel['CHANN_COMMENT'] = data.CHANN_COMMENT
                proposalChannel['TRAVEL_PERMISSION_ID'] = data.CODE
                proposalChannel['DATE'] = data.DATE
                proposalChannel['STATUS_CODE'] = 2
                proposalChannel['USER_NAME'] = data.USER_NAME

                const add = await this.TRNTRAVELPERMISSIONCHANNELRepository.insert(proposalChannel);
            } else {
                let data1 = await this.TRAVELPLANAMERepository.createQueryBuilder("proposal")
                    .update(TRAVELPLANAME)
                    .set({
                        STATUS_CODE: 2
                    })
                    .where("CODE = :CODE", { CODE: data.CODE })
                    .execute();

                let proposalChannel = new TRNTRAVELPERMISSIONCHANNEL();
                proposalChannel['TRAN_NO'] = data.TRAN_NO
                proposalChannel['EMP_CODE'] = data.EMP_CODE
                proposalChannel['Priority'] = data.Priority
                proposalChannel['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
                proposalChannel['EMP_NAME'] = data.EMP_NAME
                proposalChannel['CHANN_COMMENT'] = data.CHANN_COMMENT
                proposalChannel['TRAVEL_PERMISSION_ID'] = data.CODE
                proposalChannel['DATE'] = data.DATE
                proposalChannel['STATUS_CODE'] = 2
                proposalChannel['USER_NAME'] = data.USER_NAME

                const add = await this.TRNTRAVELPERMISSIONCHANNELRepository.insert(proposalChannel);

            }

        } else {

            if (data.Priority == 9) {
                let date = new Date()
                let data1 = await this.TRAVELPLANAMERepository.createQueryBuilder("proposal")
                    .update(TRAVELPLANAME)
                    .set({
                        STATUS_CODE: 2,
                        CHANNEL_APPROVAL_ALLOCATION: 2,
                        CHANNEL_APPROVAL_ALLOCATION_DATE: date
                    })
                    .where("CODE = :CODE", { CODE: data.CODE })
                    .execute();

                let proposalChannel = new TRNTRAVELPERMISSIONCHANNEL();
                proposalChannel['TRAN_NO'] = data.TRAN_NO
                proposalChannel['EMP_CODE'] = data.EMP_CODE
                proposalChannel['Priority'] = data.Priority
                proposalChannel['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
                proposalChannel['EMP_NAME'] = data.EMP_NAME
                proposalChannel['CHANN_COMMENT'] = data.CHANN_COMMENT
                proposalChannel['TRAVEL_PERMISSION_ID'] = data.CODE
                proposalChannel['DATE'] = data.DATE
                proposalChannel['STATUS_CODE'] = 2
                proposalChannel['USER_NAME'] = data.USER_NAME

                const add = await this.TRNTRAVELPERMISSIONCHANNELRepository.insert(proposalChannel);
            } else {
                let data1 = await this.TRAVELPLANAMERepository.createQueryBuilder("proposal")
                    .update(TRAVELPLANAME)
                    .set({
                        STATUS_CODE: 2
                    })
                    .where("CODE = :CODE", { CODE: data.CODE })
                    .execute();

                let proposalChannel = new TRNTRAVELPERMISSIONCHANNEL();
                proposalChannel['TRAN_NO'] = data.TRAN_NO
                proposalChannel['EMP_CODE'] = data.EMP_CODE
                proposalChannel['Priority'] = data.Priority
                proposalChannel['EMP_ROLE_NAME'] = data.EMP_ROLE_NAME
                proposalChannel['EMP_NAME'] = data.EMP_NAME
                proposalChannel['CHANN_COMMENT'] = data.CHANN_COMMENT
                proposalChannel['TRAVEL_PERMISSION_ID'] = data.CODE
                proposalChannel['DATE'] = data.DATE
                proposalChannel['STATUS_CODE'] = 2
                proposalChannel['USER_NAME'] = data.USER_NAME

                const add = await this.TRNTRAVELPERMISSIONCHANNELRepository.insert(proposalChannel);

            }
        }



        return data;

    }
    async approveFinance(data) {
        let missing = 0;
        let date = new Date()

        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((data.value).map(async element => {
            let data1 = await this.ASACTUALTRAVELESTIMATERepository.createQueryBuilder("proposal")
                .update(ASACTUALTRAVELESTIMATE)
                .set({
                    IS_APPROVED_FINANCE: 1,
                    STATUS_DATE: date,
                    USER_CODE: data.USER_CODE,
                    FINANCE_USER_COMMENT: data.FINANCE_USER_COMMENT,
                    ACTUAL_EXPENDITURE: element.Amount || element.ACTUAL_EXPENDITURE
                })
                // NEW: Finance can only approve what the HOD has approved (same rule as the item purchase bills)
                .where("TRAVEL_PERMISSION_ID = :TRAVEL_PERMISSION_ID AND HOD_APPROVAL = 1", { TRAVEL_PERMISSION_ID: data.CODE })
                // .andWhere("CODE =:CODE",{CODE: element.CODE})
                .execute();
            if (!data1.affected) { missing++; }
        }));
        // NEW: nothing matched -> used to answer 'approved' for a travel plan that has no actual expenses
        if (missing === (data.value || []).length) { throw new BadRequestException('The HOD has not approved the actual travel expense (or none was found) for plan ' + data.CODE + ', so nothing was approved'); }

        return;
    }

    async approveHod(data) {
        let missing = 0;
        let date = new Date()

        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((data.value).map(async element => {
            let data1 = await this.ASACTUALTRAVELESTIMATERepository.createQueryBuilder("proposal")
                .update(ASACTUALTRAVELESTIMATE)
                .set({
                    HOD_APPROVAL: data.HOD_APPROVAL,
                    HOD_APPROVAL_DATE: date,
                    USER_CODE: data.USER_CODE,
                    HOD_COMMENT: data.HOD_COMMENT,
                })
                .where("TRAVEL_PERMISSION_ID = :TRAVEL_PERMISSION_ID", { TRAVEL_PERMISSION_ID: data.CODE })
                // .andWhere("CODE =:CODE",{CODE: element.CODE})
                .execute();
            if (!data1.affected) { missing++; }
        }));
        // NEW: nothing matched -> used to answer 'approved' for a travel plan that has no actual expenses
        if (missing === (data.value || []).length) { throw new BadRequestException('No actual travel expense was found for plan ' + data.CODE + ', so nothing was approved'); }

        return;
    }



    async rejectFinance(data) {
        let date = new Date()

        let data1 = await this.ASACTUALTRAVELESTIMATERepository.createQueryBuilder("proposal")
            .update(ASACTUALTRAVELESTIMATE)
            .set({
                IS_APPROVED_FINANCE: 2,
                STATUS_DATE: date,
                USER_CODE: data.USER_CODE,
                FINANCE_USER_COMMENT: data.FINANCE_USER_COMMENT

            })
            .where("TRAVEL_PERMISSION_ID = :TRAVEL_PERMISSION_ID", { TRAVEL_PERMISSION_ID: data.CODE })
            .execute();
        return;

    }



}
