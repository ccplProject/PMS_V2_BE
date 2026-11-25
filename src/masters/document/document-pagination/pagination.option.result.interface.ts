import { MSTDOCTYPE } from "src/entity/MSTDOCTYPE.entity";
export interface PaginationResultInterface {
    data: MSTDOCTYPE[];
    recordsTotal: number;
    next?: string;
    previous?: string;
}