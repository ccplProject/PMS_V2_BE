import { MSTEMPROLEDEFINE } from "src/entity/MSTEMPROLEDEFINE.entity";
export interface PaginationResultInterface {
    data: MSTEMPROLEDEFINE[];
    recordsTotal: number;
    next?: string;
    previous?: string;
}