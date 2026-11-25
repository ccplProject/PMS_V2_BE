import { TRNPMSPROPOSAL } from "src/entity/TRNPMSPROPOSAL.entity";
export interface PaginationResultInterface {
    data: TRNPMSPROPOSAL[];
    recordsTotal: number;
    next?: string;
    previous?: string;
}