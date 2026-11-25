import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MSTEMPROLEMASTER } from 'src/entity/MSTEMPROLEMASTER.entity';
import { RoleMasterController } from './role-master.controller';
import { RoleMasterService } from './role-master.service';
import { MSTEMPSUBROLEMASTER } from 'src/entity/MSTEMPSUBROLEMASTER.entity';

@Module({
  imports: [TypeOrmModule.forFeature([MSTEMPROLEMASTER, MSTEMPSUBROLEMASTER])],
  controllers: [RoleMasterController],
  providers: [RoleMasterService]
})
export class RoleMasterModule { }
