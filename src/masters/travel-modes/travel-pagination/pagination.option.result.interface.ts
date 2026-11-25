import { MSTTRAVELMODES } from 'src/entity/MSTTRAVELMODES.entity';
export interface PaginationResultInterface {
    data: MSTTRAVELMODES[];
    recordsTotal: number;
    next?: string;
    previous?: string;
}