import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MSTBANK } from 'src/entity/MSTBANK.entity';
import { Repository } from 'typeorm';
import { HttpService } from '@nestjs/axios';



const oracledb = require('oracledb');
@Injectable()
export class BankService {
    constructor(
        @InjectRepository(MSTBANK) private readonly bankRepository: Repository<MSTBANK>,
        private httpService: HttpService,
    ) { }

    async getAllBank() {

        // let result = await this.httpService.get('http://210.212.190.40:88/registration/banklist').subscribe(async (response) => {
        //     return response
        // })
        // return result
        // let connection = await oracledb.getConnection({ user: "BWAYSFAS", password: "BWAYSFAS", connectString: "(DESCRIPTION =(ADDRESS = (PROTOCOL = TCP)(HOST = ERP3.erpcompserv.local)(PORT = 1521))(CONNECT_DATA =(SID= ORACLE)))" });

        // let deptList = await connection.execute(`SELECT * FROM mstbanksgroup`);//updated code
        // await connection.close();
        // return this.jsonConverter(result);
    }

    async getAllBudgetPaymentCode() {
        // let connection = await oracledb.getConnection({ user: "BWAYSFAS", password: "BWAYSFAS", connectString: "(DESCRIPTION =(ADDRESS = (PROTOCOL = TCP)(HOST = ERP3.erpcompserv.local)(PORT = 1521))(CONNECT_DATA =(SID= ORACLE)))" });

        // let deptList = await connection.execute(`SELECT gl_acno, budget_code FROM MSTACCTGL WHERE SUBSTR(BUDGET_CODE,1,4) IN ('A.2.','D.1.','D.2.','D.3.','D.4.','E.3.') AND is_active = 1  AND status_code = 0 AND budget_side = 'P' `);//updated code
        // await connection.close();
        // return this.jsonConverter(deptList);
    }

    async getAllBudgetReceiptCode() {
        // let connection = await oracledb.getConnection({ user: "BWAYSFAS", password: "BWAYSFAS", connectString: "(DESCRIPTION =(ADDRESS = (PROTOCOL = TCP)(HOST = ERP3.erpcompserv.local)(PORT = 1521))(CONNECT_DATA =(SID= ORACLE)))" });

        // let deptList = await connection.execute(`SELECT gl_acno, budget_code FROM MSTACCTGL WHERE SUBSTR(BUDGET_CODE,1,4) IN ('A.2.','D.1.','D.2.','D.3.','D.4.','E.3.') AND is_active = 1  AND status_code = 0 AND budget_side = 'R' `);//updated code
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

}
