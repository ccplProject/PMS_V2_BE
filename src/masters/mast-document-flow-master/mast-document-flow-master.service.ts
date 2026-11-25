import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MSTDOCUMENT_FLOW_MASTER } from "../../entity/MSTDOCUMENT_FLOW_MASTER.entity";
import { PaginationOptionsInterface } from 'src/pagination/pagination.option.interface';
import { Repository } from 'typeorm';
import { Pagination } from './mast-document-flow-masterpagination/pagination';

@Injectable()
export class MastDocumentFlowMasterService {
    constructor(
        @InjectRepository(MSTDOCUMENT_FLOW_MASTER) private readonly mstDocFlowMasterRepo: Repository<MSTDOCUMENT_FLOW_MASTER>,
    ) { }


    async load(options: PaginationOptionsInterface,): Promise<Pagination<MSTDOCUMENT_FLOW_MASTER[]>> {
        var object = {}
        // object['STATUS_CODE'] = 0
        const [data, recordsTotal] = await this.mstDocFlowMasterRepo.findAndCount({
            relations: ['mstDocFlowMaster', 'mstDocFlowMasterRole'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });
        return new Pagination<MSTDOCUMENT_FLOW_MASTER[]>({
            data,
            recordsTotal,
        });
    }

    async insert(data) {
        let result = await this.mstDocFlowMasterRepo.find({
            where: {
                TRAN_CODE: data.TRAN_CODE,
                ROLE_ID: data.ROLE_ID,
                Priority: data.Priority,
            }
        });

        if (result.length != 0) {
            throw new BadRequestException('Role Already Exists');
        } else {
            let document = new MSTDOCUMENT_FLOW_MASTER()
            document['TRAN_CODE'] = data.TRAN_CODE
            document['ROLE_ID'] = data.ROLE_ID
            document['Priority'] = data.Priority
            document['STATUS_CODE'] = data.STATUS_CODE
            document['USER_NAME'] = data.USER_NAME
            let insertData = await this.mstDocFlowMasterRepo.insert(document)
            return document
        }

    }

    //featch single row data from database
    async edit(CODE): Promise<MSTDOCUMENT_FLOW_MASTER> {
        return this.mstDocFlowMasterRepo.findOne({ where: CODE,
            relations: ['mstDocFlowMaster', 'mstDocFlowMasterRole'],
        });
    }

    getAllData() {

        let data = this.mstDocFlowMasterRepo.find({
            relations: ['mstDocFlowMaster', 'mstDocFlowMasterRole'],
        });
        return data
    }

    //Updation into database as per records
    async update(data) {
        let document = new MSTDOCUMENT_FLOW_MASTER()
        document['TRAN_CODE'] = data.TRAN_CODE
        document['ROLE_ID'] = data.ROLE_ID
        document['Priority'] = data.Priority
        document['STATUS_CODE'] = data.STATUS_CODE
        document['USER_NAME'] = data.USER_NAME
        let insertData = await this.mstDocFlowMasterRepo.update(data.CODE, document)
        return insertData
    }
}
