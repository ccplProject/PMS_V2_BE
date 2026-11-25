import { MSTEMPROLEDEFINE } from "src/entity/MSTEMPROLEDEFINE.entity";
import { PaginationResultInterface } from "./pagination.option.result.interface";

export class Pagination3<PaginationEntity> {
    public data: MSTEMPROLEDEFINE[];
    public recordsFiltered: number;
    public recordsTotal: number;

    constructor(paginationResults: PaginationResultInterface) {
        this.data = paginationResults.data;
        this.recordsFiltered = paginationResults.data.length;
        this.recordsTotal = paginationResults.recordsTotal;
    }
}