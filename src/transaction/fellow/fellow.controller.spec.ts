import { Test, TestingModule } from '@nestjs/testing';
import { FellowController } from './fellow.controller';

describe('FellowController', () => {
  let controller: FellowController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FellowController],
    }).compile();

    controller = module.get<FellowController>(FellowController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
