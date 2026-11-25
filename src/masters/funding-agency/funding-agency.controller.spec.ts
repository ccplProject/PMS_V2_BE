import { Test, TestingModule } from '@nestjs/testing';
import { FundingAgencyController } from './funding-agency.controller';

describe('FundingAgencyController', () => {
  let controller: FundingAgencyController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FundingAgencyController],
    }).compile();

    controller = module.get<FundingAgencyController>(FundingAgencyController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
