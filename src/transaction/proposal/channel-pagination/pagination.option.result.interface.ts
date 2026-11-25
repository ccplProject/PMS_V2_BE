import { TRNPMSPROPOSALCHANNEL } from "src/entity/TRNPMSPROPOSALCHANNEL.entity";
export interface PaginationResultInterface1 {
    data: TRNPMSPROPOSALCHANNEL[];
    recordsTotal: number;
    next?: string;
    previous?: string;
}