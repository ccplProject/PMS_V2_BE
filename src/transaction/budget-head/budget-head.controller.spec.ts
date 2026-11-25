import { Test, TestingModule } from '@nestjs/testing';
import { BudgetHeadController } from './budget-head.controller';

describe('BudgetHeadController', () => {
  let controller: BudgetHeadController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BudgetHeadController],
    }).compile();

    controller = module.get<BudgetHeadController>(BudgetHeadController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
