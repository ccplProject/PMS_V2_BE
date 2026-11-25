import { MSTCOMMDEPARTMENT } from "src/entity/MSTCOMMDEPARTMENT.entity";
export interface PaginationResultInterface {
    data: MSTCOMMDEPARTMENT[];
    recordsTotal: number;
    next?: string;
    previous?: string;
}