import { uniqueFileId } from '../../common/unique-file-id';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TRNPMSPROPOSALFUNDINGAGENCIES } from '../../entity/TRNPMSPROPOSALFUNDINGAGENCIES.entity';
import { TRNPMSPROPOSAL } from '../../entity/TRNPMSPROPOSAL.entity';
import { TRNPMSPROPOSALFUNDINGAGENCIESATTACH } from '../../entity/TRNPMSPROPOSALFUNDINGAGENCIESATTACH.entity';
import { Pagination } from './funding-agenciespagination/pagination';
import { Pagination1 } from './sanctionBudget/pagination';
import { PaginationDto } from 'src/pagination/pagination.dto';
import { PaginationOptionsInterface } from 'src/pagination/pagination.option.interface';
import * as fs from 'fs';
import * as  moment from 'moment';

import { TRNPMSPROPOSALPSANCTIONBUDGET } from 'src/entity/TRNPMSPROPOSALPSANCTIONBUDGET.entity';
import { DataType } from 'ajv/dist/compile/validate/dataType';
@Injectable()
export class FundingAgenciesService {
    constructor(
        @InjectRepository(TRNPMSPROPOSAL) private readonly proposalRepository: Repository<TRNPMSPROPOSAL>,
        @InjectRepository(TRNPMSPROPOSALFUNDINGAGENCIES) private readonly fundingAgencyRepository: Repository<TRNPMSPROPOSALFUNDINGAGENCIES>,
        @InjectRepository(TRNPMSPROPOSALFUNDINGAGENCIESATTACH) private readonly attachFundingRepository: Repository<TRNPMSPROPOSALFUNDINGAGENCIESATTACH>,
        @InjectRepository(TRNPMSPROPOSALPSANCTIONBUDGET) private readonly TRNPMSPROPOSALPSANCTIONBUDGETRepository: Repository<TRNPMSPROPOSALPSANCTIONBUDGET>,) { }

    //insert into funding agency and funding agency attach table 
    async insert(data) {

        let fundingAgency = new TRNPMSPROPOSALFUNDINGAGENCIES()

        fundingAgency['TRAN_TYPE'] = data.TRAN_TYPE
        fundingAgency['TRAN_NO'] = data.TRAN_NO
        fundingAgency['EMP_CODE'] = data.EMP_CODE
        fundingAgency['FUNDING_AGENCY_CODE'] = data.FUNDING_AGENCY_CODE
        fundingAgency['OUTWARD_NUMBER'] = data.OUTWARD_NUMBER
        fundingAgency['USER_NAME'] = data.USER_NAME
        fundingAgency['DATE'] = data.DATE
        fundingAgency['YEAR'] = data.YEAR
        fundingAgency['STATUS_CODE'] = 0

        let fundingAgencyInsert = await this.fundingAgencyRepository.save(fundingAgency)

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
                const file_path: string = `upload/${data.TRAN_NO}/${file_name}.${mimeType[1]}`;
                fs.writeFile(file_path, response.data, 'base64', function (err) {
                    if (err) throw err
                })

                let document = new TRNPMSPROPOSALFUNDINGAGENCIESATTACH()
                document['TRAN_NO'] = data.TRAN_NO
                document['DOC_CODE'] = Number(key)
                document['ATTACH_PATH'] = file_path
                document['STATUS_CODE'] = 0
                document['USER_NAME'] = data.USER_NAME

                const doc = await this.attachFundingRepository.save(document)
            }
        }));
    }



    //status code 0 datatable api
    async statusCodeZeroData(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSALFUNDINGAGENCIES[]>> {
        var object = {}
        object['STATUS_CODE'] = 0

        const [data, recordsTotal] = await this.fundingAgencyRepository.findAndCount({
            relations: ['fundingAgencyCode', 'fundingAgencyTranType', 'fundingAgency', 'fundingAgency.department', 'fundingAgency.scheme', 'fundingAgency.funAjency'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });
        return new Pagination<TRNPMSPROPOSALFUNDINGAGENCIES[]>({
            data,
            recordsTotal,
        });
    }

    async hodstatuszero(options: PaginationOptionsInterface): Promise<Pagination<TRNPMSPROPOSALFUNDINGAGENCIES[]>> {
        var object = {}
        let arra = []
        object['STATUS_CODE'] = 1
        let result = await this.TRNPMSPROPOSALPSANCTIONBUDGETRepository.find()

        let [data, recordsTotal] = await this.fundingAgencyRepository.createQueryBuilder('fund')
            .leftJoinAndSelect('fund.fundingAgencyCode', 'fundingAgencyCode')
            .leftJoinAndSelect('fund.fundingAgencyTranType', 'fundingAgencyTranType')
            .leftJoinAndSelect('fund.fundingAgency', 'fundingAgency')
            .innerJoinAndSelect('fundingAgency.department', 'department')
            .innerJoinAndSelect('fundingAgency.scheme', 'scheme')
            .innerJoinAndSelect('fundingAgency.funAjency', 'funAjency')
            .where(object)
            .andWhere("department.CODE = :code", { code: options.filterData })
            .orderBy('fund.CODE', 'DESC')
            .getManyAndCount()


        const res1 = data.filter((page1) => result.find(page2 => (page1.TRAN_NO === page2.TRAN_NO) && (page2.HOD_APPROVAL == 0) && page1.YEAR === page2.PROJECT_YEAR ))

        if (result.length != 0) {
            data = res1
            recordsTotal = res1.length
            return new Pagination<TRNPMSPROPOSALFUNDINGAGENCIES[]>({
                data,
                recordsTotal
            })
        } else {
            return new Pagination<TRNPMSPROPOSALFUNDINGAGENCIES[]>({
                data,
                recordsTotal
            })
        }
    }

    async hodstatusone(options: PaginationOptionsInterface): Promise<Pagination<TRNPMSPROPOSALFUNDINGAGENCIES[]>> {
        var object = {}
        let arra = []
        object['STATUS_CODE'] = 1
        let result = await this.TRNPMSPROPOSALPSANCTIONBUDGETRepository.find()
        let [data, recordsTotal] = await this.fundingAgencyRepository.createQueryBuilder('fund')
            .leftJoinAndSelect('fund.fundingAgencyCode', 'fundingAgencyCode')
            .leftJoinAndSelect('fund.fundingAgencyTranType', 'fundingAgencyTranType')
            .leftJoinAndSelect('fund.fundingAgency', 'fundingAgency')
            .innerJoinAndSelect('fundingAgency.department', 'department')
            .innerJoinAndSelect('fundingAgency.scheme', 'scheme')
            .innerJoinAndSelect('fundingAgency.funAjency', 'funAjency')
            .where(object)
            .orderBy('fund.CODE', 'DESC')
            .getManyAndCount()
            //    console.log("data ->>", data )
        let tabledata = await this.proposalRepository.find({ where: { DEPARTMENT_ALLOCATED_TABLE: options.filterData } })

        const res1 = data.filter((page1) => result.find(page2 =>
            // console.log("Page2", page2)
            (page1.TRAN_NO === page2.TRAN_NO) && (page2.HOD_APPROVAL == 1) && (page2.TABLE_APPROVAL == 0) && (page1.YEAR === page2.PROJECT_YEAR)))
        const res2 = res1.filter((page1) => tabledata.find(page2 => (page1.TRAN_NO === page2.TRAN_NO)))
        // console.log(res1)
        if (result.length != 0) {
            data = res2
            // console.log("data ->>", data)
            recordsTotal = res2.length
            return new Pagination<TRNPMSPROPOSALFUNDINGAGENCIES[]>({
                data,
                recordsTotal
            })
        } else {
            return new Pagination<TRNPMSPROPOSALFUNDINGAGENCIES[]>({
                data,
                recordsTotal
            })
        }
        // const unique = [...new Map(data.map(item => [item['TRAN_NO'] && (item['HOD_APPROVAL'] == 2), item])).values()];

        // if (data.length != 0) {
        //     const data = unique
        //     recordsTotal = unique.length
        //     return new Pagination<TRNPMSPROPOSALFUNDINGAGENCIES[]>({
        //         data,
        //         recordsTotal
        //     })
        // } else {
        //     return new Pagination<TRNPMSPROPOSALFUNDINGAGENCIES[]>({
        //         data,
        //         recordsTotal
        //     })
        // }
        // return new Pagination1<TRNPMSPROPOSALPSANCTIONBUDGET[]>({
        //     data,
        //     recordsTotal
        // })
    }

    async statusCodeZeroDataEMP(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSALFUNDINGAGENCIES[]>> {
        var object = {}

        let tranData = await this.proposalRepository.find({ where: { EMP_CODE: options.filterData } })
        if (tranData.length != 0) {
            for (let i = 0; i <= tranData.length - 1; i++) {
                let date1 = moment(new Date()).format('DD/MM/YYYY')
                // console.log(date1)
                if (date1 == tranData[i].PROJECT_END_DATE) {
                    object['EMP_CODE'] = options.filterData
                    const [data, recordsTotal] = await this.fundingAgencyRepository.findAndCount({
                        relations: ['fundingAgencyCode', 'fundingAgencyTranType', 'fundingAgency', 'fundingAgency.department', 'fundingAgency.scheme', 'fundingAgency.funAjency'],
                        take: options.limit,
                        skip: options.page,
                        where: object,
                        order: { CODE: 'DESC' }
                    });
                    return new Pagination<TRNPMSPROPOSALFUNDINGAGENCIES[]>({
                        data,
                        recordsTotal,
                    });
                } else {
                    object['STATUS_CODE'] = 0
                    object['EMP_CODE'] = options.filterData
                    const [data, recordsTotal] = await this.fundingAgencyRepository.findAndCount({
                        relations: ['fundingAgencyCode', 'fundingAgencyTranType', 'fundingAgency', 'fundingAgency.department', 'fundingAgency.scheme', 'fundingAgency.funAjency'],
                        take: options.limit,
                        skip: options.page,
                        where: object,
                        order: { CODE: 'DESC' }
                    });
                    return new Pagination<TRNPMSPROPOSALFUNDINGAGENCIES[]>({
                        data,
                        recordsTotal,
                    });
                }
            }
        }
    }



    async statusCodeThreeData(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSALFUNDINGAGENCIES[]>> {
        var object = {}
        object['STATUS_CODE'] = 3
        object['EMP_CODE'] = options.filterData
        const [data, recordsTotal] = await this.fundingAgencyRepository.findAndCount({
            relations: ['fundingAgencyCode', 'fundingAgencyTranType', 'fundingAgency', 'fundingAgency.department', 'fundingAgency.scheme', 'fundingAgency.funAjency'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });
        return new Pagination<TRNPMSPROPOSALFUNDINGAGENCIES[]>({
            data,
            recordsTotal,
        });
    }

    //status code 1 datatable api
    async statusCodeOneData(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSALFUNDINGAGENCIES[]>> {
        var object = {}
        object['STATUS_CODE'] = 1
        const [data, recordsTotal] = await this.fundingAgencyRepository.findAndCount({
            relations: ['fundingAgencyCode', 'fundingAgency', 'fundingAgencyTranType'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });
        return new Pagination<TRNPMSPROPOSALFUNDINGAGENCIES[]>({
            data,
            recordsTotal,
        });
    }
    //status code 2 datatable api
    async statusCodeTwoData(options: PaginationOptionsInterface,): Promise<Pagination<TRNPMSPROPOSALFUNDINGAGENCIES[]>> {
        var object = {}
        object['STATUS_CODE'] = 2
        const [data, recordsTotal] = await this.fundingAgencyRepository.findAndCount({
            relations: ['fundingAgencyCode', 'fundingAgency', 'fundingAgencyTranType'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });
        return new Pagination<TRNPMSPROPOSALFUNDINGAGENCIES[]>({
            data,
            recordsTotal,
        });
    }

    async pendinfundagency() {
        var object = {}
        object['STATUS_CODE'] = 0
        let fetchData = await this.fundingAgencyRepository.find({
            where: object,
            relations: ['fundingAgencyCode', 'fundingAgency', 'fundingAgencyTranType'],
        })
        return fetchData
    }

    async approvefundagency() {
        var object = {}
        object['STATUS_CODE'] = 1
        let fetchData = await this.fundingAgencyRepository.find({
            where: object,
            relations: ['fundingAgencyCode', 'fundingAgency', 'fundingAgencyTranType'],
        })
        return fetchData
    }

    async checkStatusCodeZeroWithTranNo(TRAN_NO) {
        var object = {}
        object['STATUS_CODE'] = 0
        let fetchData = await this.fundingAgencyRepository.findOne({
      where: { ...TRAN_NO, ...object },
            relations: ['fundingAgencyCode', 'fundingAgency', 'fundingAgencyTranType'],
        })
        return fetchData
    }
    async StatusCode() {
        var object = {}
        var object1 = {}
        object['STATUS_CODE'] = 0
        let fetchData = await this.fundingAgencyRepository.find({
            where: object,
            relations: ['fundingAgencyCode', 'fundingAgency', 'fundingAgencyTranType'],
        })


        object1['FUNDING_AGENCY_STATUS'] = 0
        let fetchData1 = await this.proposalRepository.find({
            where: object1,
            relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget'],
        })
        let array = []

        if (fetchData.length != 0) {
            fetchData.forEach(element => {
                fetchData1.forEach(element1 => {
                    if (element.TRAN_NO == element1.TRAN_NO) {
                        array.push(element)
                    }
                });

            });
        }
        return array
    }


    async checkStatusCodeOne() {
        var object = {}
        object['FUNDING_AGENCY_STATUS'] = 1
        let fetchData = await this.proposalRepository.find({
            where: object,
            relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget'],
        })
        return fetchData
    }

    async hodstatusTwo(data) {
        var object = {}
        object['FUNDING_AGENCY_STATUS'] = 1
        let fetchData = await this.proposalRepository.find({
            where: data.EMP_CODE,
            relations: ['tranType', 'department', 'scheme', 'funAjency', 'proposalAttachment', 'proposedBudget', 'SanctionBudgetTran'],
        })

        let newdata = []

        if (fetchData.length != 0) {
            for (let i = 0; i <= fetchData.length - 1; i++) {
                if (fetchData[i].SanctionBudgetTran) {
                    for (let j = 0; j <= fetchData[i].SanctionBudgetTran.length - 1; j++) {
                        if (fetchData[i].SanctionBudgetTran[j].HOD_APPROVAL == 2) {
                            newdata.push(fetchData[i])
                            break;
                        }

                    }
                }
            }

            fetchData = newdata
        }



        return fetchData
    }

}
