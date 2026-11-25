import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MSTPROJECTITEMSUBHEAD } from 'src/entity/MSTPROJECTITEMSUBHEAD.entity';
import { ItemSubHeadController } from './item-sub-head.controller';
import { ItemSubHeadService } from './item-sub-head.service';

@Module({
  imports: [TypeOrmModule.forFeature([MSTPROJECTITEMSUBHEAD])],
  controllers: [ItemSubHeadController],
  providers: [ItemSubHeadService]
})
export class ItemSubHeadModule {}
