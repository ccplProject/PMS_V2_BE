import { Test, TestingModule } from '@nestjs/testing';
import { ItemSubHeadService } from './item-sub-head.service';

describe('ItemSubHeadService', () => {
  let service: ItemSubHeadService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ItemSubHeadService],
    }).compile();

    service = module.get<ItemSubHeadService>(ItemSubHeadService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
