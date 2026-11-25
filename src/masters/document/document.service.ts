import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MSTDOCTYPE } from 'src/entity/MSTDOCTYPE.entity';
import { PAGEDOCMAPPING } from 'src/entity/PAGEDOCMAPPING.entity';
import { PaginationOptionsInterface } from 'src/pagination/pagination.option.interface';
import { Repository } from 'typeorm';
import { Pagination } from './document-pagination/pagination';

@Injectable()
export class DocumentService {

    constructor(
        @InjectRepository(MSTDOCTYPE) private readonly documentRepository: Repository<MSTDOCTYPE>,
        @InjectRepository(PAGEDOCMAPPING) private readonly pagedocumentRepository: Repository<PAGEDOCMAPPING>
    ) { }

    async getAllDocument() {
        return await this.documentRepository.find({
            order: {
                NAME: 'ASC'
            },
            where: { STATUS_CODE: 1 }
        })
    }

    async getDocumentMapping() {
        return await this.pagedocumentRepository.find({
            relations: ['tranType', 'tranSubType', 'document'],
            order: {
                CODE: 'ASC'
            },
            where: { STATUS_CODE: 1 }
        })
    }

    async insert(data) {
        return await this.documentRepository.insert(data)
    }

    async edit(CODE) {
        return await this.documentRepository.findOne({ where: CODE })
    }

    async update(data) {
        return await this.documentRepository.update(data.CODE, data)
    }

    async loadtabledata() {
        return await this.documentRepository.find({ order: { CODE: 'DESC' } })
    }
}
