import { TRNPMSPROPOSALFUNDINGAGENCIES } from '../../../entity/TRNPMSPROPOSALFUNDINGAGENCIES.entity';
export interface PaginationResultInterface {
    data: TRNPMSPROPOSALFUNDINGAGENCIES[];
    recordsTotal: number;
    next?: string;
    previous?: string;
}