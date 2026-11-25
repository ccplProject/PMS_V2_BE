import { MSTEMPROLEMASTER } from 'src/entity/MSTEMPROLEMASTER.entity';
import { ROLEDATAMASTER } from '../entity/role-master.entity';
export class PaginationResultInterface {

    data: MSTEMPROLEMASTER[];
    recordsTotal: number;
    next?: string;
    previous?: string;

};
// import { ROLEDATAMASTER } from '../entity/role-master.entity';
// export class PaginationResultInterface {

//     data: ROLEDATAMASTER[];
//     recordsTotal: number;
//     next?: string;
//     previous?: string;

// };