import { Injectable } from '@nestjs/common';
import { DepartmentController } from './department.controller';
import { MSTCOMMDEPARTMENT } from '../../entity/MSTCOMMDEPARTMENT.entity'
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaginationOptionsInterface } from 'src/pagination/pagination.option.interface';
import { Pagination } from './dpartment-pagination/pagination';

@Injectable()
export class DepartmentService {

    constructor(
        @InjectRepository(MSTCOMMDEPARTMENT) private readonly departmentRepository: Repository<MSTCOMMDEPARTMENT>
    ) { }

    async getAllDepartment() {
        return await this.departmentRepository.find({
            order: {
                NAME: 'ASC'
            },
            where: { STATUS_CODE: 1 }
        })
    }

    async insert(data) {
        return await this.departmentRepository.insert(data)
    }

    async edit(CODE) {
        return await this.departmentRepository.findOne({ where: CODE })
    }

    async update(data) {
        return await this.departmentRepository.update(data.CODE, data)
    }

    async loadtabledata() {
        return await this.departmentRepository.find({ order: { CODE: 'DESC' } })
    }
}
