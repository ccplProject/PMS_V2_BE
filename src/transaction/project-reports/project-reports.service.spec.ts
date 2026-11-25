import { Test, TestingModule } from '@nestjs/testing';
import { ProjectReportsService } from './project-reports.service';

describe('ProjectReportsService', () => {
  let service: ProjectReportsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ProjectReportsService],
    }).compile();

    service = module.get<ProjectReportsService>(ProjectReportsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
