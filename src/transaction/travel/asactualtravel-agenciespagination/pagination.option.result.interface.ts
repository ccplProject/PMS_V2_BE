import { ASACTUALTRAVELESTIMATE } from '../../../entity/ASACTUALTRAVELESTIMATE.entity'
export interface PaginationResultInterface {
    data: ASACTUALTRAVELESTIMATE[];
    recordsTotal: number;
    next?: string;
    previous?: string;
}