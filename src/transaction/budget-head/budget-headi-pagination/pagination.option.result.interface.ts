import { TRNPMSPROPOSALBUDGETHEADI } from "src/entity/TRNPMSPROPOSALBUDGETHEADI.entity";
export interface PaginationResultInterface {
    data: TRNPMSPROPOSALBUDGETHEADI[];
    recordsTotal: number;
    next?: string;
    previous?: string;
}