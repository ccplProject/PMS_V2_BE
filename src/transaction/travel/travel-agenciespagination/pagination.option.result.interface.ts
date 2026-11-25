import { TRAVELPLANAME } from '../../../entity/NAMETRAVELPLAN.entity'
export interface PaginationResultInterface {
    data: TRAVELPLANAME[];
    recordsTotal: number;
    next?: string;
    previous?: string;
}