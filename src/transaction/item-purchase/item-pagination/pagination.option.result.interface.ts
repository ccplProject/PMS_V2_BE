import { REQUESTITEMPURCHASEPERMISSION } from '../../../entity/REQUESTITEMPURCHASEPERMISSION.entity'
export interface PaginationResultInterface {
    data: REQUESTITEMPURCHASEPERMISSION[];
    recordsTotal: number;
    next?: string;
    previous?: string;
}