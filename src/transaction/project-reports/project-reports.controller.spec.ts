import { Test, TestingModule } from '@nestjs/testing';
import { ProjectReportsController } from './project-reports.controller';

describe('ProjectReportsController', () => {
  let controller: ProjectReportsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProjectReportsController],
    }).compile();

    controller = module.get<ProjectReportsController>(ProjectReportsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
