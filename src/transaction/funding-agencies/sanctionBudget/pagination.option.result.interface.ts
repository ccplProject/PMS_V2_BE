import { TRNPMSPROPOSALPSANCTIONBUDGET } from '../../../entity/TRNPMSPROPOSALPSANCTIONBUDGET.entity';
export interface PaginationResultInterface1 {
    data: TRNPMSPROPOSALPSANCTIONBUDGET[];
    recordsTotal: number;
    next?: string;
    previous?: string;
}