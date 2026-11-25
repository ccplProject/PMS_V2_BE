import { BadRequestException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { System_master } from '../utility/user-defination/entity/system.entity';
import { USERDEFINATION } from '../utility/user-defination/entity/user-defination.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MSTCOMMEMPLOYEE } from '../entity/MSTCOMMEMPLOYEE.entity';
import { User } from '../auth/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(private usersService: UsersService,
    @InjectRepository(System_master) private systemMaster: Repository<System_master>,
    @InjectRepository(USERDEFINATION) private userdefination: Repository<USERDEFINATION>,
    @InjectRepository(MSTCOMMEMPLOYEE) private employeedefination: Repository<MSTCOMMEMPLOYEE>,
    private jwtService: JwtService,
) { }

  // ---- OLD (crashed with a TypeError/500 for an unknown username and returned the password hash to the browser) ----
  // async validateUser(username: string, pass: string): Promise<any> {
  //   const user = await this.usersService.findOne(username);
  //   const isMatch = await bcrypt.compare(pass, user.PASSWORD);
  //   if (user && isMatch && user.STATUS_CODE == 1) {
  //     const { password, ...result } = user;
  //     return result;
  //   }
  // }
  // ---- NEW ----
  async validateUser(username: string, pass: string): Promise<any> {
    const user = await this.usersService.findOne(username);
    if (!user || !user.PASSWORD) {
      return null; // -> 401 'Please check your username and password' instead of a 500
    }
    const isMatch = await bcrypt.compare(pass, user.PASSWORD);
    if (isMatch && user.STATUS_CODE == 1) {
      const { PASSWORD, ...result } = user; // never send the password hash to the browser
      return result;
    }
    return null;
  }

  async validateUserOld(username: string, pass: string): Promise<any> {
    const user = await this.usersService.findOne(username);
    const isMatch = await bcrypt.compare(pass, user.PASSWORD);
    // if(user.LOG_STATUS == '1'){
    //   throw new BadRequestException('User already logged in application',);
    // }
    if (user && isMatch && user.STATUS_CODE == 1) {
      const { password, ...result } = user;

      return result;
    }
    // throw new UnauthorizedException();
  }
  // async validateUser(username: string, pass: string): Promise<any> {
  //   const user = await this.usersService.findOne(username);
  //   const isMatch = await bcrypt.compare(pass, user.PASSWORD);
  //   // if(user.LOG_STATUS == '1'){
  //   //   throw new BadRequestException('User already logged in application',);
  //   // }
  //   if (user && isMatch && user.STATUS == 'active') {
  //     const { password, ...result } = user;
  //     this.userdefination.update(user.id,{LOG_STATUS:'1'});
  //     return result;
  //   }
  //   // throw new UnauthorizedException();
  // }

  async login(user: any) {
    const system_master = await this.systemMaster.find();
    // OLD: const payload = { username: user.username, sub: user.userId };
    // (both were always undefined for employees, so the token identified nobody)
    const payload = { username: user.USERNAME, sub: user.EMP_CODE };
    return {
      access_token: this.jwtService.sign(payload),
      user: user,
      system_master: system_master
    };
  }
  // async login(user: any) {
  //   const system_master = await this.systemMaster.find();
  //   const payload = { username: user.username, sub: user.userId };
  //   return {
  //     access_token: this.jwtService.sign(payload),
  //     user: user,
  //     system_master: system_master
  //   };
  // }

  


}
