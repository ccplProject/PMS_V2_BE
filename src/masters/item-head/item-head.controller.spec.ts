import { Test, TestingModule } from '@nestjs/testing';
import { ItemHeadController } from './item-head.controller';

describe('ItemHeadController', () => {
  let controller: ItemHeadController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ItemHeadController],
    }).compile();

    controller = module.get<ItemHeadController>(ItemHeadController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
