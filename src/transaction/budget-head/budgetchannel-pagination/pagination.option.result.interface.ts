import { TRNPMSPROPOSALSANCTIONBUDGETCHANNEL } from "src/entity/TRNPMSPROPOSALSANCTIONBUDGETCHANNEL.entity";
export interface PaginationResultInterface {
    data: TRNPMSPROPOSALSANCTIONBUDGETCHANNEL[];
    recordsTotal: number;
    next?: string;
    previous?: string;
}