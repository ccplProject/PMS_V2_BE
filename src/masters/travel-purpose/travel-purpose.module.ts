import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MSTTRAVELPURPOSE } from 'src/entity/MSTTRAVELPURPOSE.entity';
import { TravelPurposeController } from './travel-purpose.controller';
import { TravelPurposeService } from './travel-purpose.service';

@Module({
  imports: [TypeOrmModule.forFeature([MSTTRAVELPURPOSE])],
  controllers: [TravelPurposeController],
  providers: [TravelPurposeService]
})
export class TravelPurposeModule {}
