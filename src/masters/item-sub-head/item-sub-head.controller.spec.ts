import { Test, TestingModule } from '@nestjs/testing';
import { ItemSubHeadController } from './item-sub-head.controller';

describe('ItemSubHeadController', () => {
  let controller: ItemSubHeadController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ItemSubHeadController],
    }).compile();

    controller = module.get<ItemSubHeadController>(ItemSubHeadController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
