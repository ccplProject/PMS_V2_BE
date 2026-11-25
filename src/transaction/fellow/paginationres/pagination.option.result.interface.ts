import { FELLOWRESIGNATION } from "src/entity/FELLOWRESIGNATION.entity";
export interface PaginationResultInterface2 {
    data: FELLOWRESIGNATION[];
    recordsTotal: number;
    next?: string;
    previous?: string;
}