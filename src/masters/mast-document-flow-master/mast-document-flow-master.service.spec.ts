import { Test, TestingModule } from '@nestjs/testing';
import { MastDocumentFlowMasterService } from './mast-document-flow-master.service';

describe('MastDocumentFlowMasterService', () => {
  let service: MastDocumentFlowMasterService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MastDocumentFlowMasterService],
    }).compile();

    service = module.get<MastDocumentFlowMasterService>(MastDocumentFlowMasterService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
