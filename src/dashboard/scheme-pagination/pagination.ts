import { MSTSCHEME } from "src/entity/MSTSCHEME.entity";
import { PaginationResultInterface } from "./pagination.option.result.interface";

export class Pagination2<PaginationEntity> {
    public data: MSTSCHEME[];
    public recordsFiltered: number;
    public recordsTotal: number;

    constructor(paginationResults: PaginationResultInterface) {
        this.data = paginationResults.data;
        this.recordsFiltered = paginationResults.data.length;
        this.recordsTotal = paginationResults.recordsTotal;
    }
}