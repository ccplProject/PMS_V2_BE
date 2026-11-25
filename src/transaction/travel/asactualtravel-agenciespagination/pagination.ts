import { ASACTUALTRAVELESTIMATE } from '../../../entity/ASACTUALTRAVELESTIMATE.entity'
import { PaginationResultInterface } from "./pagination.option.result.interface";

export class Pagination1<PaginationEntity> {
    public data: ASACTUALTRAVELESTIMATE[];
    public recordsFiltered: number;
    public recordsTotal: number;

    constructor(paginationResults: PaginationResultInterface) {
        this.data = paginationResults.data;
        this.recordsFiltered = paginationResults.data.length;
        this.recordsTotal = paginationResults.recordsTotal;
    }
}