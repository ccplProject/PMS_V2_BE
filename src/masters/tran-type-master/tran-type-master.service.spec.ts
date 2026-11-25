import { Test, TestingModule } from '@nestjs/testing';
import { TranTypeMasterService } from './tran-type-master.service';

describe('TranTypeMasterService', () => {
  let service: TranTypeMasterService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TranTypeMasterService],
    }).compile();

    service = module.get<TranTypeMasterService>(TranTypeMasterService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
