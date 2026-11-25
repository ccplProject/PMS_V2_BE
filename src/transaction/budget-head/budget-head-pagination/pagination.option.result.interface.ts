import { TRNPMSPROPOSALPROPOSEDBUDGET } from "src/entity/TRNPMSPROPOSALPROPOSEDBUDGET.entity";
export interface PaginationResultInterface {
    data: TRNPMSPROPOSALPROPOSEDBUDGET[];
    recordsTotal: number;
    next?: string;
    previous?: string;
}