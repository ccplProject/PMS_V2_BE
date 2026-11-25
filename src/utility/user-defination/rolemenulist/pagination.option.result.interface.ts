import { MSTEMPROLEHASPERMISSION } from 'src/entity/MSTEMPROLEHASPERMISSION.entity';
import { ROLEHASPERMISSION } from '../entity/role-has-permission.entity';
import { USERDEFINATION } from '../entity/user-defination.entity';
export class PaginationResultInterfacerolemenulist {

    data: MSTEMPROLEHASPERMISSION[];
    recordsTotal: number;
    next?: string;
    previous?: string;

};
// import { ROLEHASPERMISSION } from '../entity/role-has-permission.entity';
// import { USERDEFINATION } from '../entity/user-defination.entity';
// export class PaginationResultInterfacerolemenulist {

//     data: ROLEHASPERMISSION[];
//     recordsTotal: number;
//     next?: string;
//     previous?: string;

// };