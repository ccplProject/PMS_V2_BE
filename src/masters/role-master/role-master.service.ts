import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MSTEMPROLEMASTER } from 'src/entity/MSTEMPROLEMASTER.entity';
import { MSTEMPSUBROLEMASTER } from 'src/entity/MSTEMPSUBROLEMASTER.entity';
import { Repository } from 'typeorm';

@Injectable()
export class RoleMasterService {
    constructor(
        @InjectRepository(MSTEMPROLEMASTER) private readonly roleRepository: Repository<MSTEMPROLEMASTER>,
        @InjectRepository(MSTEMPSUBROLEMASTER) private readonly subroleRepository: Repository<MSTEMPSUBROLEMASTER>
    ) { }

    async getAllRole() {
        return await this.roleRepository.find({
            order: {
                NAME: 'ASC'
            },
            where: { STATUS_CODE: 1 }
        })
    }

    async getSubRole(id) {
        return await this.subroleRepository.find({
            order: {
                NAME: 'ASC'
            },
            where: { STATUS_CODE: 1 , ROLE_NO: id}
        })
    }

    async getAllAccessRole() {
        return await this.roleRepository.find({
            order: {
                NAME: 'ASC'
            },
            where: { STATUS_CODE: 1, APPROV_ACCESS: 1 }
        })
    }


}
