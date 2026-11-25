import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { notification } from './entity/NOTIFICATION.entity';


@Injectable()
export class AppService {
  constructor(@InjectRepository(notification) private readonly _notificationService: Repository<notification>) { }
  getHello(): string {
    return 'Hello World!';
  }
  async notification() {
    return await this._notificationService.find({ where: { 'Status': 0 } });
  }

}



