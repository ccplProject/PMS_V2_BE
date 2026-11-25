import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MSTTRANTYPE } from 'src/entity/MSTTRANTYPE.entity';
import { Repository } from 'typeorm';

@Injectable()
export class TranTypeMasterService {

    constructor(
        @InjectRepository(MSTTRANTYPE) private readonly tranTypeRepository: Repository<MSTTRANTYPE>
    ) { }

    async getAllTranType() {
        return await this.tranTypeRepository.find({
            order: {
                CODE: 'ASC'
            },
            where: { STATUS_CODE: 1 }
        })
    }
}
