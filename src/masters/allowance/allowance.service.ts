import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MSTALLOWANCE } from 'src/entity/MSTALLOWANCE.entity';
import { PaginationOptionsInterface } from 'src/pagination/pagination.option.interface';
import { Repository } from 'typeorm';
import { Pagination } from './allowance-pagination/pagination';

@Injectable()
export class AllowanceService {
    constructor(
        @InjectRepository(MSTALLOWANCE) private readonly allowanceRepository: Repository<MSTALLOWANCE>
    ) { }

    async getAllAllowance() {
        return await this.allowanceRepository.find({
            order: {
                NAME: 'ASC'
            },
            where: { STATUS_CODE: 1 }
        })
    }

    async insert(data) {
        return await this.allowanceRepository.insert(data)
    }

    async edit(CODE) {
        return await this.allowanceRepository.findOne({ where: CODE })
    }

    async update(data) {
        return await this.allowanceRepository.update(data.CODE, data)
    }


    async loadtabledata() {
        return await this.allowanceRepository.find({ order: { CODE: 'DESC' } })
    }
}
