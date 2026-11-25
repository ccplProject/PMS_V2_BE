import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MSTSCHEME } from 'src/entity/MSTSCHEME.entity';
import { SchemeController } from './scheme.controller';
import { SchemeService } from './scheme.service';

@Module({
  imports: [TypeOrmModule.forFeature([MSTSCHEME])],
  controllers: [SchemeController],
  providers: [SchemeService]
})
export class SchemeModule {}
