import { Test, TestingModule } from '@nestjs/testing';
import { TravelModesService } from './travel-modes.service';

describe('TravelModesService', () => {
  let service: TravelModesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TravelModesService],
    }).compile();

    service = module.get<TravelModesService>(TravelModesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
