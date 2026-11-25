import { Module } from '@nestjs/common';
import { DepartmentController } from './department.controller';
import { DepartmentService } from './department.service';
import { MSTCOMMDEPARTMENT } from '../../entity/MSTCOMMDEPARTMENT.entity'
import { TypeOrmModule } from '@nestjs/typeorm';


@Module({
  imports: [TypeOrmModule.forFeature([MSTCOMMDEPARTMENT])],
  controllers: [DepartmentController],
  providers: [DepartmentService]
})
export class DepartmentModule { }
