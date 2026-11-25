import { Test, TestingModule } from '@nestjs/testing';
import { FundingAgencyService } from './funding-agency.service';

describe('FundingAgencyService', () => {
  let service: FundingAgencyService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FundingAgencyService],
    }).compile();

    service = module.get<FundingAgencyService>(FundingAgencyService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
