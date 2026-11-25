import { Module } from '@nestjs/common';
import { TravelModesController } from './travel-modes.controller';
import { TravelModesService } from './travel-modes.service';
import { MSTTRAVELMODES } from 'src/entity/MSTTRAVELMODES.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([MSTTRAVELMODES])],
  controllers: [TravelModesController],
  providers: [TravelModesService]
})
export class TravelModesModule {}
