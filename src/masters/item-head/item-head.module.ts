import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MSTPROJECTITEMHEAD } from 'src/entity/MSTPROJECTITEMHEAD.entity';
import { ItemHeadController } from './item-head.controller';
import { ItemHeadService } from './item-head.service';

@Module({
  imports: [TypeOrmModule.forFeature([MSTPROJECTITEMHEAD])],
  controllers: [ItemHeadController],
  providers: [ItemHeadService]
})
export class ItemHeadModule {}
