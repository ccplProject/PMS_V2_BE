import { MSTPROJECTITEMSUBHEAD } from "src/entity/MSTPROJECTITEMSUBHEAD.entity";
import { PaginationResultInterface } from "./pagination.option.result.interface";

export class Pagination<PaginationEntity> {
    public data: MSTPROJECTITEMSUBHEAD[];
    public recordsFiltered: number;
    public recordsTotal: number;

    constructor(paginationResults: PaginationResultInterface) {
        this.data = paginationResults.data;
        this.recordsFiltered = paginationResults.data.length;
        this.recordsTotal = paginationResults.recordsTotal;
    }
}