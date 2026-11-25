import { FELLOWPAYMENT } from "src/entity/FELLOWPAYMENT.entity";
export interface PaginationResultInterface1 {
    data: FELLOWPAYMENT[];
    recordsTotal: number;
    next?: string;
    previous?: string;
}