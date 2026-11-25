import { MSTSCHEME } from "src/entity/MSTSCHEME.entity";
export interface PaginationResultInterface {
    data: MSTSCHEME[];
    recordsTotal: number;
    next?: string;
    previous?: string;
}