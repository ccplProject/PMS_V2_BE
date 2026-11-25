import { PaginationResultInterfacerolemenulist } from "./pagination.option.result.interface";
import { USERDEFINATION } from '../entity/user-defination.entity';
import { ROLEHASPERMISSION } from "../entity/role-has-permission.entity";
import { MSTEMPROLEHASPERMISSION } from "src/entity/MSTEMPROLEHASPERMISSION.entity";

export class Paginationrolemenu<PaginationEntity> {
    public data: MSTEMPROLEHASPERMISSION[];
    public recordsFiltered: number;
    public recordsTotal: number;

    constructor(paginationResults: PaginationResultInterfacerolemenulist) {

        this.data = paginationResults.data;
        this.recordsFiltered = paginationResults.data.length;
        this.recordsTotal = paginationResults.recordsTotal;

    }
}
// import { PaginationResultInterfacerolemenulist } from "./pagination.option.result.interface";
// import { USERDEFINATION } from '../entity/user-defination.entity';
// import { ROLEHASPERMISSION } from "../entity/role-has-permission.entity";

// export class Paginationrolemenu<PaginationEntity> {
//     public data: ROLEHASPERMISSION[];
//     public recordsFiltered: number;
//     public recordsTotal: number;

//     constructor(paginationResults: PaginationResultInterfacerolemenulist) {

//         this.data = paginationResults.data;
//         this.recordsFiltered = paginationResults.data.length;
//         this.recordsTotal = paginationResults.recordsTotal;

//     }
// }