import { MSTCOMMEMPLOYEE } from '../../../entity/MSTCOMMEMPLOYEE.entity';
import { USERDEFINATION } from '../entity/user-defination.entity';
export class PaginationResultInterface {

    data: MSTCOMMEMPLOYEE[];
    recordsTotal: number;
    next?: string;
    previous?: string;

};
// import { USERDEFINATION } from '../entity/user-defination.entity';
// export class PaginationResultInterface {

//     data: USERDEFINATION[];
//     recordsTotal: number;
//     next?: string;
//     previous?: string;

// };