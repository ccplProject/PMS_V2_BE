import { MSTPROJECTITEMHEAD } from "src/entity/MSTPROJECTITEMHEAD.entity";
export interface PaginationResultInterface {
    data: MSTPROJECTITEMHEAD[];
    recordsTotal: number;
    next?: string;
    previous?: string;
}