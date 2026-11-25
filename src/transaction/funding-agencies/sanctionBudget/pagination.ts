import { TRNPMSPROPOSALPSANCTIONBUDGET } from '../../../entity/TRNPMSPROPOSALPSANCTIONBUDGET.entity';
import { PaginationResultInterface1 } from "./pagination.option.result.interface";

export class Pagination1<PaginationEntity> {
    public data: TRNPMSPROPOSALPSANCTIONBUDGET[];
    public recordsFiltered: number;
    public recordsTotal: number;

    constructor(paginationResults: PaginationResultInterface1) {
        this.data = paginationResults.data;
        this.recordsFiltered = paginationResults.data.length;
        this.recordsTotal = paginationResults.recordsTotal;
    }
}