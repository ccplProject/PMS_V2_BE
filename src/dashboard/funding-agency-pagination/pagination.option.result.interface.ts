import { MSTFUNDINGAGENCY } from "src/entity/MSTFUNDINGAGENCY.entity";
export interface PaginationResultInterface {
    data: MSTFUNDINGAGENCY[];
    recordsTotal: number;
    next?: string;
    previous?: string;
}