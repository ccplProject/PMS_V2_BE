import { MSTPROJECTITEMSUBHEAD } from "src/entity/MSTPROJECTITEMSUBHEAD.entity";
export interface PaginationResultInterface {
    data: MSTPROJECTITEMSUBHEAD[];
    recordsTotal: number;
    next?: string;
    previous?: string;
}