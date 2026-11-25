import { Test, TestingModule } from '@nestjs/testing';
import { BudgetHeadService } from './budget-head.service';

describe('BudgetHeadService', () => {
  let service: BudgetHeadService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BudgetHeadService],
    }).compile();

    service = module.get<BudgetHeadService>(BudgetHeadService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
