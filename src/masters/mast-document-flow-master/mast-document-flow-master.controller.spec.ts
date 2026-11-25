import { Test, TestingModule } from '@nestjs/testing';
import { MastDocumentFlowMasterController } from './mast-document-flow-master.controller';

describe('MastDocumentFlowMasterController', () => {
  let controller: MastDocumentFlowMasterController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MastDocumentFlowMasterController],
    }).compile();

    controller = module.get<MastDocumentFlowMasterController>(MastDocumentFlowMasterController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
