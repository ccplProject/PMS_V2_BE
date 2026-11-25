import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MSTPROJECTITEMHEAD } from 'src/entity/MSTPROJECTITEMHEAD.entity';
import { PaginationOptionsInterface } from 'src/pagination/pagination.option.interface';
import { Repository } from 'typeorm';
import { Pagination } from './item-head-pagination/pagination';

@Injectable()
export class ItemHeadService {

    constructor(
        @InjectRepository(MSTPROJECTITEMHEAD) private readonly itemHeadRepository: Repository<MSTPROJECTITEMHEAD>
    ) { }

    async getAllItemHead() {
        return await this.itemHeadRepository.find({
            order: {
                NAME: 'ASC'
            },
            where: { STATUS_CODE: 1 }
        })
    }

    async insert(data) {
        return await this.itemHeadRepository.insert(data)
    }

    async edit(CODE) {
        return await this.itemHeadRepository.findOne({ where: CODE })
    }

    async update(data) {
        return await this.itemHeadRepository.update(data.CODE, data)
    }

    async loadtabledata() {
        return await this.itemHeadRepository.find({ order: { CODE: 'DESC' } })
    }
}
