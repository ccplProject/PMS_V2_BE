import { Test, TestingModule } from '@nestjs/testing';
import { FellowAllowanceController } from './fellow-allowance.controller';

describe('FellowAllowanceController', () => {
  let controller: FellowAllowanceController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FellowAllowanceController],
    }).compile();

    controller = module.get<FellowAllowanceController>(FellowAllowanceController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
