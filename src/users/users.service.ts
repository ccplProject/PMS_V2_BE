import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { USERDEFINATION } from 'src/utility/user-defination/entity/user-defination.entity';
import { Repository } from 'typeorm';
import { UrlWithStringQuery } from 'url';
import { UserDefinationService} from '../utility/user-defination/user-defination.service';
export type User = any;
@Injectable()
export class UsersService {
  userData: any;

  constructor(
   private userService : UserDefinationService
  ){}
   
      // OLD: loaded EVERY employee with 5 joins on every login, then searched in memory:
      // async findOne(username: string): Promise<User | undefined> {
      //   this.userData =  await this.userService.getuserdefinationList();
      //   let data= this.userData.find(user => user.USERNAME === username);
      //   return data
      // }
      // NEW: same data/shape, but only the requested user is read from the database.
      async findOne(username: string): Promise<User | undefined> {
        if (!username) return undefined;
        return await this.userService.getUserForLogin(username);
      }
}
