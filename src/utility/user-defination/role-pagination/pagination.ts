import { PaginationResultInterface } from "./pagination.option.result.interface";
import { MSTEMPROLEMASTER } from "src/entity/MSTEMPROLEMASTER.entity";

export class Pagination1<PaginationEntity> {
    public data: MSTEMPROLEMASTER[];
    public recordsFiltered: number;
    public recordsTotal: number;

    constructor(paginationResults: PaginationResultInterface) {

        this.data = paginationResults.data;
        this.recordsFiltered = paginationResults.data.length;
        this.recordsTotal = paginationResults.recordsTotal;

    }
}
// import { PaginationResultInterface } from "./pagination.option.result.interface";
// import { ROLEDATAMASTER } from "../entity/role-master.entity";

// export class Pagination1<PaginationEntity> {
//     public data: ROLEDATAMASTER[];
//     public recordsFiltered: number;
//     public recordsTotal: number;

//     constructor(paginationResults: PaginationResultInterface) {

//         this.data = paginationResults.data;
//         this.recordsFiltered = paginationResults.data.length;
//         this.recordsTotal = paginationResults.recordsTotal;

//     }
// }