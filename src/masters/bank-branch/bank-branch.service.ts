import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MSTBANKBRANCH } from 'src/entity/MSTBANKBRANCH.entity';
import { Repository } from 'typeorm';
const oracledb = require('oracledb');
@Injectable()
export class BankBranchService {
    constructor(
        @InjectRepository(MSTBANKBRANCH) private readonly bankBranchRepository: Repository<MSTBANKBRANCH>
    ) { }

    async getAllBankBranch(code) {
        
        // let connection = await oracledb.getConnection({ user: "BWAYSFAS", password: "BWAYSFAS", connectString: "(DESCRIPTION =(ADDRESS = (PROTOCOL = TCP)(HOST = ERP3.erpcompserv.local)(PORT = 1521))(CONNECT_DATA =(SID= ORACLE)))" });

        // let deptList = await connection.execute(`SELECT sub_glacno, subgl_name, bank_acno FROM MSTACCTGLSUB WHERE sub_glcode = 12 AND is_active = 0 AND status_code = 0 AND bank_code = ${code}`);//updated code
        // await connection.close();
        // return this.jsonConverter(deptList);
    }

    async jsonConverter(jsonData) {
        let metadata = jsonData.metaData;
        let rowData = jsonData.rows;

        let finalObject = new Array();

        rowData.forEach((ele, index) => {

            let array = new Array();
            let obj = {}

            ele.forEach((element, index) => {
                let key = metadata[index].name;
                obj[metadata[index].name] = element;
            })
            finalObject.push(obj);
        })
        return finalObject;
    }
    // async getAllBankBranch(code) {
    //     return await this.bankBranchRepository.find({
    //         relations: ['bank'],
    //         order: {
    //             NAME: 'ASC'
    //         },
    //         where: { BANK_CODE: code, STATUS_CODE: 1 },
    //     })
    // }



}
