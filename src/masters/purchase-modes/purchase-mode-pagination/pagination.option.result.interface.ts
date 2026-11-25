import { MSTPURCHASEMODES } from 'src/entity/MSTPURCHASEMODES.entity';
export interface PaginationResultInterface {
    data: MSTPURCHASEMODES[];
    recordsTotal: number;
    next?: string;
    previous?: string;
}