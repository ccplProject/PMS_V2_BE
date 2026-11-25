import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PAGEDOCMAPPING } from 'src/entity/PAGEDOCMAPPING.entity';
import { PaginationOptionsInterface } from 'src/pagination/pagination.option.interface';
import { Repository } from 'typeorm';
import { Pagination } from './page-mapping-pagination/pagination';

@Injectable()
export class PageMappingService {
    constructor(
        @InjectRepository(PAGEDOCMAPPING) private readonly mstDocMappingMasterRepo: Repository<PAGEDOCMAPPING>,
    ) { }


    async load(options: PaginationOptionsInterface,): Promise<Pagination<PAGEDOCMAPPING[]>> {
        var object = {}
        // object['STATUS_CODE'] = 0
        const [data, recordsTotal] = await this.mstDocMappingMasterRepo.findAndCount({
            relations: ['tranType', 'document'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });
        return new Pagination<PAGEDOCMAPPING[]>({
            data,
            recordsTotal,
        });
    }

    async insert(data) {
        let result = await this.mstDocMappingMasterRepo.find({
            where: {
                DOC_CODE: data.DOC_CODE,
                TRAN_TYPE: data.TRAN_TYPE
            }
        });

        if (result.length != 0) {
            throw new BadRequestException('Role Already Exists');
        } else {
            let document = new PAGEDOCMAPPING()

            document['DOC_CODE'] = data.DOC_CODE
            document['STATUS_CODE'] = data.STATUS_CODE
            document['TRAN_TYPE'] = data.TRAN_TYPE
            document['USER_NAME'] = data.USER_NAME

            let insertData = await this.mstDocMappingMasterRepo.insert(document)
            return document
        }

    }


    //featch single row data from database
    async edit(CODE): Promise<PAGEDOCMAPPING> {
        return this.mstDocMappingMasterRepo.findOne({ where: CODE,
            relations: ['tranType', 'document'],
        });
    }

    getAllData() {

        let data = this.mstDocMappingMasterRepo.find({
            relations: ['tranType', 'document'],
        });
        return data
    }

    //Updation into database as per records
    async update(data) {
        let document = new PAGEDOCMAPPING()
        document['DOC_CODE'] = data.DOC_CODE
        document['STATUS_CODE'] = data.STATUS_CODE
        document['TRAN_TYPE'] = data.TRAN_TYPE
        document['USER_NAME'] = data.USER_NAME
        let insertData = await this.mstDocMappingMasterRepo.update(data.CODE, document)
        return insertData
    }
}
