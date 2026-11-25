import { Test, TestingModule } from '@nestjs/testing';
import { TranTypeMasterController } from './tran-type-master.controller';

describe('TranTypeMasterController', () => {
  let controller: TranTypeMasterController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TranTypeMasterController],
    }).compile();

    controller = module.get<TranTypeMasterController>(TranTypeMasterController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
