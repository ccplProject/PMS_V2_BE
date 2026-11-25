import { Test, TestingModule } from '@nestjs/testing';
import { PageMappingService } from './page-mapping.service';

describe('PageMappingService', () => {
  let service: PageMappingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PageMappingService],
    }).compile();

    service = module.get<PageMappingService>(PageMappingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
