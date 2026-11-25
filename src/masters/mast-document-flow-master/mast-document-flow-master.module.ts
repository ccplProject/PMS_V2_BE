import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MastDocumentFlowMasterController } from './mast-document-flow-master.controller';
import { MastDocumentFlowMasterService } from './mast-document-flow-master.service';
import { MSTDOCUMENT_FLOW_MASTER } from "../../entity/MSTDOCUMENT_FLOW_MASTER.entity";
@Module({
  imports: [TypeOrmModule.forFeature([MSTDOCUMENT_FLOW_MASTER])],
  controllers: [MastDocumentFlowMasterController],
  providers: [MastDocumentFlowMasterService]
})
export class MastDocumentFlowMasterModule { }
