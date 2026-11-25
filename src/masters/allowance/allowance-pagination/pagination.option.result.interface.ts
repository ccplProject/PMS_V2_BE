import { MSTALLOWANCE } from "src/entity/MSTALLOWANCE.entity";
export interface PaginationResultInterface {
    data: MSTALLOWANCE[];
    recordsTotal: number;
    next?: string;
    previous?: string;
}