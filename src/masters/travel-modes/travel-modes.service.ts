import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MSTTRAVELMODES } from 'src/entity/MSTTRAVELMODES.entity';
import { PaginationOptionsInterface } from 'src/pagination/pagination.option.interface';
import { Repository } from 'typeorm';
import { Pagination } from './travel-pagination/pagination';

@Injectable()
export class TravelModesService {
    constructor(
        @InjectRepository(MSTTRAVELMODES) private readonly travelModeRepository: Repository<MSTTRAVELMODES>
    ) { }

    async getAllTravelMode() {
        return await this.travelModeRepository.find({
            order: {
                NAME: 'ASC'
            },
            where: { STATUS_CODE: 1 }
        })
    }

    async insert(data) {
        let res = await this.travelModeRepository.insert(data)
        return res
    }

    async edit(CODE) {
        let data = await this.travelModeRepository.findOne({ where: CODE })
        return data
    }

    async update(data) {
        return await this.travelModeRepository.update(data.CODE, data)
    }

    async loadtabledata() {
        return await this.travelModeRepository.find({ order: { CODE: 'DESC' } })
    }
}
