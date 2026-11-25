import { PAGEDOCMAPPING } from "src/entity/PAGEDOCMAPPING.entity";
export interface PaginationResultInterface {
    data: PAGEDOCMAPPING[];
    recordsTotal: number;
    next?: string;
    previous?: string;
}