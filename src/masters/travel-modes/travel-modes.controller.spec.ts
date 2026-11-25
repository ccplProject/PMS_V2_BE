import { Test, TestingModule } from '@nestjs/testing';
import { TravelModesController } from './travel-modes.controller';

describe('TravelModesController', () => {
  let controller: TravelModesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TravelModesController],
    }).compile();

    controller = module.get<TravelModesController>(TravelModesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
