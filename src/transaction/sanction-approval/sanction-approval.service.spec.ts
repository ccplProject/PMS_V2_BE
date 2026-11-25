import { Test, TestingModule } from '@nestjs/testing';
import { SanctionApprovalService } from './sanction-approval.service';

describe('SanctionApprovalService', () => {
  let service: SanctionApprovalService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SanctionApprovalService],
    }).compile();

    service = module.get<SanctionApprovalService>(SanctionApprovalService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
