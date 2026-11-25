import { Test, TestingModule } from '@nestjs/testing';
import { RoleMasterController } from './role-master.controller';

describe('RoleMasterController', () => {
  let controller: RoleMasterController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RoleMasterController],
    }).compile();

    controller = module.get<RoleMasterController>(RoleMasterController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
