import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MSTSCHEME } from 'src/entity/MSTSCHEME.entity';
import { PaginationOptionsInterface } from 'src/pagination/pagination.option.interface';
import { Repository } from 'typeorm'
import { Pagination } from './scheme-pagination/pagination';

@Injectable()
export class SchemeService {

    constructor(
        @InjectRepository(MSTSCHEME) private readonly schemeRepository: Repository<MSTSCHEME>
    ) { }

    async getAllScheme() {
        return await this.schemeRepository.find({
            order: {
                NAME: 'ASC'
            },
            where: { STATUS_CODE: 1 }
        })
    }

    async insert(data) {
        return await this.schemeRepository.insert(data)
    }

    async edit(CODE) {
        return await this.schemeRepository.findOne({ where: CODE })
    }

    async update(data) {
        return await this.schemeRepository.update(data.CODE, data)
    }


    async loadtabledata() {
        return await this.schemeRepository.find({ order: { CODE: 'DESC' } })
    }

}
