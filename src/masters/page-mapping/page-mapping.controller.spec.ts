import { Test, TestingModule } from '@nestjs/testing';
import { PageMappingController } from './page-mapping.controller';

describe('PageMappingController', () => {
  let controller: PageMappingController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PageMappingController],
    }).compile();

    controller = module.get<PageMappingController>(PageMappingController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
