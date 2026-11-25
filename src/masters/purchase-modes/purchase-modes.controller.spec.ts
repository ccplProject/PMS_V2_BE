import { Test, TestingModule } from '@nestjs/testing';
import { PurchaseModesController } from './purchase-modes.controller';

describe('PurchaseModesController', () => {
  let controller: PurchaseModesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PurchaseModesController],
    }).compile();

    controller = module.get<PurchaseModesController>(PurchaseModesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
