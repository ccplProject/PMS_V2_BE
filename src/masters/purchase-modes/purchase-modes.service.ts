import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MSTPURCHASEMODES } from 'src/entity/MSTPURCHASEMODES.entity';
import { PaginationOptionsInterface } from 'src/pagination/pagination.option.interface';
import { Repository } from 'typeorm';
import { Pagination } from './purchase-mode-pagination/pagination';

@Injectable()
export class PurchaseModesService {

    constructor(
        @InjectRepository(MSTPURCHASEMODES) private readonly purchaseModeRepository: Repository<MSTPURCHASEMODES>
    ) { }

    async getAllPurchaseModes() {
        return await this.purchaseModeRepository.find({
            order: {
                NAME: 'ASC'
            },
            where: { STATUS_CODE: 1 }
        })
    }

    async insert(data) {
        return await this.purchaseModeRepository.insert(data)
    }

    async edit(CODE) {
        return await this.purchaseModeRepository.findOne({ where: CODE })
    }

    async update(data) {
        return await this.purchaseModeRepository.update(data.CODE, data)
    }

    async loadtabledata() {
        return await this.purchaseModeRepository.find({ order: { CODE: 'DESC' } })
    }

}
