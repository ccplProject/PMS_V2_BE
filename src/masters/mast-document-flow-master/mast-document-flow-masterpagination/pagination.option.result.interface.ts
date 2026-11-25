import { MSTDOCUMENT_FLOW_MASTER } from "../../../entity/MSTDOCUMENT_FLOW_MASTER.entity";
export interface PaginationResultInterface {
    data: MSTDOCUMENT_FLOW_MASTER[];
    recordsTotal: number;
    next?: string;
    previous?: string;
}