import { Test, TestingModule } from '@nestjs/testing';
import { ItemPurchaseService } from './item-purchase.service';

describe('ItemPurchaseService', () => {
  let service: ItemPurchaseService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ItemPurchaseService],
    }).compile();

    service = module.get<ItemPurchaseService>(ItemPurchaseService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
