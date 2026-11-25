import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MSTDOCTYPE } from 'src/entity/MSTDOCTYPE.entity';
import { PAGEDOCMAPPING } from 'src/entity/PAGEDOCMAPPING.entity';
import { DocumentController } from './document.controller';
import { DocumentService } from './document.service';

@Module({
  imports: [TypeOrmModule.forFeature([MSTDOCTYPE,PAGEDOCMAPPING])],
  controllers: [DocumentController],
  providers: [DocumentService]
})
export class DocumentModule {}
