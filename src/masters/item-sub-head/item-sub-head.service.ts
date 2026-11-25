import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MSTPROJECTITEMSUBHEAD } from 'src/entity/MSTPROJECTITEMSUBHEAD.entity';
import { PaginationOptionsInterface } from 'src/pagination/pagination.option.interface';
import { Repository } from 'typeorm';
import { Pagination } from './item-sub-head-pagination/pagination';

@Injectable()
export class ItemSubHeadService {

    constructor(
        @InjectRepository(MSTPROJECTITEMSUBHEAD) private readonly itemHeadSubRepository: Repository<MSTPROJECTITEMSUBHEAD>
    ) { }

    async getAllItemSubHead(code) {

        return await this.itemHeadSubRepository.find({
            relations: ['itemHead'],
            order: {
                NAME: 'ASC'
            },
            where: { HEAD_ID: code, STATUS_CODE: 1 },
        })
    }

    async insert(data) {
        return await this.itemHeadSubRepository.insert(data)
    }

    async edit(CODE) {
        return await this.itemHeadSubRepository.findOne({ where: CODE,
            relations: ['itemHead'],
            order: {
                NAME: 'ASC'
            },
        })
    }

    async update(data) {
        return await this.itemHeadSubRepository.update(data.CODE, data)
    }

    async loadtabledata(options: PaginationOptionsInterface,): Promise<Pagination<MSTPROJECTITEMSUBHEAD[]>> {

        const [data, recordsTotal] = await this.itemHeadSubRepository.findAndCount({
            relations: ['itemHead'],
            take: options.limit,
            skip: options.page,
            order: { CODE: 'DESC' }
        });
        return new Pagination<MSTPROJECTITEMSUBHEAD[]>({
            data,
            recordsTotal,
        });
    }
}
