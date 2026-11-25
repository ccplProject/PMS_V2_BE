import { Test, TestingModule } from '@nestjs/testing';
import { FellowAllowanceService } from './fellow-allowance.service';

describe('FellowAllowanceService', () => {
  let service: FellowAllowanceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FellowAllowanceService],
    }).compile();

    service = module.get<FellowAllowanceService>(FellowAllowanceService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
