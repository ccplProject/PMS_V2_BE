import { Test, TestingModule } from '@nestjs/testing';
import { ItemHeadService } from './item-head.service';

describe('ItemHeadService', () => {
  let service: ItemHeadService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ItemHeadService],
    }).compile();

    service = module.get<ItemHeadService>(ItemHeadService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
