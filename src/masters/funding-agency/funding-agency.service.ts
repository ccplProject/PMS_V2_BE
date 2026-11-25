import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MSTFUNDINGAGENCY } from 'src/entity/MSTFUNDINGAGENCY.entity';
import { PaginationOptionsInterface } from 'src/pagination/pagination.option.interface';
import { Repository } from 'typeorm';
import { Pagination } from './funding-agency-pagination/pagination';

@Injectable()
export class FundingAgencyService {
  constructor(
    @InjectRepository(MSTFUNDINGAGENCY) private readonly fundingAgencyRepository: Repository<MSTFUNDINGAGENCY>
  ) { }

  async getAllFundingAgency() {
    return await this.fundingAgencyRepository.find({
      order: {
        NAME: 'ASC'
      },
      where: { STATUS_CODE: 1 }
    })
  }

  async insert(data) {
    let result = await this.fundingAgencyRepository.find({
      where: {
        NAME: data.NAME
      }
    });

    if (result.length != 0) {
      throw new BadRequestException('Funding Agency Already Exists');
    } else {
      return this.fundingAgencyRepository.save(data);
    }
  }

  async update(data) {
    return await this.fundingAgencyRepository.update(data.CODE, data)
  }

  async loadtabledata(options: PaginationOptionsInterface,): Promise<Pagination<MSTFUNDINGAGENCY[]>> {

    const [data, recordsTotal] = await this.fundingAgencyRepository.findAndCount({
      relations: ['table'],
      take: options.limit,
      skip: options.page,
      order: { CODE: 'DESC' }
    });
    return new Pagination<MSTFUNDINGAGENCY[]>({
      data,
      recordsTotal,
    });
  }

  async edit(CODE) {
    return await this.fundingAgencyRepository.findOne({ where: CODE, relations: ['table'] })
  }
}
