import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MSTTRAVELPURPOSE } from 'src/entity/MSTTRAVELPURPOSE.entity';
import { Repository } from 'typeorm';

@Injectable()
export class TravelPurposeService {

    constructor(
        @InjectRepository(MSTTRAVELPURPOSE) private readonly travelPurposeRepository: Repository<MSTTRAVELPURPOSE>
    ) { }

    async getAllTravelPurpose() {
        return await this.travelPurposeRepository.find({
            order: {
                NAME: 'ASC'
            },
            where: { STATUS_CODE: 1 }
        })
    }
}
