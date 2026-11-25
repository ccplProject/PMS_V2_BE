import { REQUESTITEMPURCHASEPERMISSION } from '../../../entity/REQUESTITEMPURCHASEPERMISSION.entity'
import { PaginationResultInterface } from "./pagination.option.result.interface";

export class Pagination<PaginationEntity> {
    public data: REQUESTITEMPURCHASEPERMISSION[];
    public recordsFiltered: number;
    public recordsTotal: number;

    constructor(paginationResults: PaginationResultInterface) {
        this.data = paginationResults.data;
        this.recordsFiltered = paginationResults.data.length;
        this.recordsTotal = paginationResults.recordsTotal;
    }
}