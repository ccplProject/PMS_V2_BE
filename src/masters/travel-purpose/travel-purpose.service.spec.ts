import { Test, TestingModule } from '@nestjs/testing';
import { TravelPurposeService } from './travel-purpose.service';

describe('TravelPurposeService', () => {
  let service: TravelPurposeService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TravelPurposeService],
    }).compile();

    service = module.get<TravelPurposeService>(TravelPurposeService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
