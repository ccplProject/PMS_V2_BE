import { TRNPMSPROPOSAL } from "src/entity/TRNPMSPROPOSAL.entity";
import { PaginationResultInterface } from "./pagination.option.result.interface";

export class Pagination4<PaginationEntity> {
    public data: TRNPMSPROPOSAL[];
    public recordsFiltered: number;
    public recordsTotal: number;

    constructor(paginationResults: PaginationResultInterface) {
        this.data = paginationResults.data;
        this.recordsFiltered = paginationResults.data.length;
        this.recordsTotal = paginationResults.recordsTotal;
    }
}