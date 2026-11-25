import { Module } from '@nestjs/common';
import { PurchaseModesService } from './purchase-modes.service';
import { PurchaseModesController } from './purchase-modes.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MSTPURCHASEMODES } from 'src/entity/MSTPURCHASEMODES.entity';

@Module({
  imports: [TypeOrmModule.forFeature([MSTPURCHASEMODES])],
  providers: [PurchaseModesService],
  controllers: [PurchaseModesController]
})
export class PurchaseModesModule {}
