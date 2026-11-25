import { FELLOWRESIGNATION } from '../../../entity/FELLOWRESIGNATION.entity';
import { PaginationResultInterface2 } from "./pagination.option.result.interface";

export class Pagination2<PaginationEntity> {
    public data: FELLOWRESIGNATION[];
    public recordsFiltered: number;
    public recordsTotal: number;

    constructor(paginationResults: PaginationResultInterface2) {
        this.data = paginationResults.data;
        this.recordsFiltered = paginationResults.data.length;
        this.recordsTotal = paginationResults.recordsTotal;
    }
}