import { Module } from '@nestjs/common';
import { TranTypeMasterService } from './tran-type-master.service';
import { TranTypeMasterController } from './tran-type-master.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MSTTRANTYPE } from 'src/entity/MSTTRANTYPE.entity';

@Module({
  imports: [TypeOrmModule.forFeature([MSTTRANTYPE])],
  providers: [TranTypeMasterService],
  controllers: [TranTypeMasterController]
})
export class TranTypeMasterModule {}
