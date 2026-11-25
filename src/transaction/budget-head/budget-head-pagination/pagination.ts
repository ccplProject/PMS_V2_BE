import { TRNPMSPROPOSALPROPOSEDBUDGET } from "src/entity/TRNPMSPROPOSALPROPOSEDBUDGET.entity";
import { PaginationResultInterface } from "./pagination.option.result.interface";

export class Pagination<PaginationEntity> {
    public data: TRNPMSPROPOSALPROPOSEDBUDGET[];
    public recordsFiltered: number;
    public recordsTotal: number;

    constructor(paginationResults: PaginationResultInterface) {
        this.data = paginationResults.data;
        this.recordsFiltered = paginationResults.data.length;
        this.recordsTotal = paginationResults.recordsTotal;
    }
}