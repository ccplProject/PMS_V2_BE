import { TRNPMSPROPOSALSANCTIONBUDGETCHANNEL } from "src/entity/TRNPMSPROPOSALSANCTIONBUDGETCHANNEL.entity";
import { PaginationResultInterface } from "./pagination.option.result.interface";

export class Pagination3<PaginationEntity> {
    public data: TRNPMSPROPOSALSANCTIONBUDGETCHANNEL[];
    public recordsFiltered: number;
    public recordsTotal: number;

    constructor(paginationResults: PaginationResultInterface) {
        this.data = paginationResults.data;
        this.recordsFiltered = paginationResults.data.length;
        this.recordsTotal = paginationResults.recordsTotal;
    }
}