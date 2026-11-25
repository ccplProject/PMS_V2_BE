import { Test, TestingModule } from '@nestjs/testing';
import { TravelPurposeController } from './travel-purpose.controller';

describe('TravelPurposeController', () => {
  let controller: TravelPurposeController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TravelPurposeController],
    }).compile();

    controller = module.get<TravelPurposeController>(TravelPurposeController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
