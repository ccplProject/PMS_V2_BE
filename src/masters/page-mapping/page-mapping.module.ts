import { Module } from '@nestjs/common';
import { PageMappingService } from './page-mapping.service';
import { PageMappingController } from './page-mapping.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PAGEDOCMAPPING } from 'src/entity/PAGEDOCMAPPING.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PAGEDOCMAPPING])],
  providers: [PageMappingService],
  controllers: [PageMappingController]
})
export class PageMappingModule {}
