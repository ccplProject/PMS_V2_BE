import { Test, TestingModule } from '@nestjs/testing';
import { ItemPurchaseController } from './item-purchase.controller';

describe('ItemPurchaseController', () => {
  let controller: ItemPurchaseController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ItemPurchaseController],
    }).compile();

    controller = module.get<ItemPurchaseController>(ItemPurchaseController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
