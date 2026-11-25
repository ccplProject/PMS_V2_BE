import { Test, TestingModule } from '@nestjs/testing';
import { PurchaseModesService } from './purchase-modes.service';

describe('PurchaseModesService', () => {
  let service: PurchaseModesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PurchaseModesService],
    }).compile();

    service = module.get<PurchaseModesService>(PurchaseModesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
