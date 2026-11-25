import { PaginationResultInterfacerole } from "./pagination.option.result.interface";

import { ROLEDATAMASTER } from "../entity/role-master.entity";

export class Paginationrole<PaginationEntity> {
    // public data: ROLEDATAMASTER[];
    // public recordsFiltered: number;
    // public recordsTotal: number;

    // constructor(paginationResults: PaginationResultInterfacerole) {

    //     this.data = paginationResults.data;
    //     this.recordsFiltered = paginationResults.data.length;
    //     this.recordsTotal = paginationResults.recordsTotal;

    // }
    public data: ROLEDATAMASTER[];
    public recordsFiltered: number;
    public recordsTotal: number;

    constructor(paginationResults: PaginationResultInterfacerole) {

        this.data = paginationResults.data;
        this.recordsFiltered = paginationResults.data.length;
        this.recordsTotal = paginationResults.recordsTotal;

    }
}