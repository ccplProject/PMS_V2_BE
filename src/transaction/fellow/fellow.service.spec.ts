import { Test, TestingModule } from '@nestjs/testing';
import { FellowService } from './fellow.service';

describe('FellowService', () => {
  let service: FellowService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FellowService],
    }).compile();

    service = module.get<FellowService>(FellowService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
