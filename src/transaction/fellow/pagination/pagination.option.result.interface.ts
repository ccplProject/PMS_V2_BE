import { MSTFELLOW } from "src/entity/MSTFELLOW.entity";
export interface PaginationResultInterface {
    data: MSTFELLOW[];
    recordsTotal: number;
    next?: string;
    previous?: string;
}