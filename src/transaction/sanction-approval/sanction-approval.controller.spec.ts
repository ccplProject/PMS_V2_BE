import { Test, TestingModule } from '@nestjs/testing';
import { SanctionApprovalController } from './sanction-approval.controller';

describe('SanctionApprovalController', () => {
  let controller: SanctionApprovalController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SanctionApprovalController],
    }).compile();

    controller = module.get<SanctionApprovalController>(SanctionApprovalController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
