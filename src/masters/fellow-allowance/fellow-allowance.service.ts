import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MSTFELLOW_ALLOWANCE } from 'src/entity/MSTFELLOW_ALLOWANCE.entity';
import { Repository } from 'typeorm';

@Injectable()
export class FellowAllowanceService {
    constructor(
        @InjectRepository(MSTFELLOW_ALLOWANCE) private readonly fellowAllowanceRepository: Repository<MSTFELLOW_ALLOWANCE>
    ) { }

    async getAllFellowAllowance(code) {
        return await this.fellowAllowanceRepository.find({
            order: {
                FELLOW_ID: 'ASC'
            },
            where: { ALLOWANCE_ID: code, STATUS_CODE: 1 }
        })
    }
}
