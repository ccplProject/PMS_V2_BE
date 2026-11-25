import { TRNPMSPROPOSALBUDGETHEADI } from "src/entity/TRNPMSPROPOSALBUDGETHEADI.entity";
import { PaginationResultInterface } from "./pagination.option.result.interface";

export class Pagination1<PaginationEntity> {
    public data: TRNPMSPROPOSALBUDGETHEADI[];
    public recordsFiltered: number;
    public recordsTotal: number;

    constructor(paginationResults: PaginationResultInterface) {
        this.data = paginationResults.data;
        this.recordsFiltered = paginationResults.data.length;
        this.recordsTotal = paginationResults.recordsTotal;
    }
}