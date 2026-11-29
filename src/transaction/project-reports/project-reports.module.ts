import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectReportsController } from './project-reports.controller';
import { ProjectReportsService } from './project-reports.service';
import { PROGRESSREPORTSIXMONTH } from '../../entity/PROGRESSREPORTSIXMONTH.entity';
import { PROGRESSREPORTYEARLY } from '../../entity/PROGRESSREPORTYEARLY.entity';
import { PROGRESSREPORTYEARLYATTACH } from '../../entity/PROGRESSREPORTYEARLYATTACH.entity';
import { PROGRESSREPORTMIDTERMATTACH } from '../../entity/PROGRESSREPORTMIDTERMATTACH.entity';
import { PROGRESSREPORTMIDTERM } from '../../entity/PROGRESSREPORTMIDTERM.entity';
import { PROGRESSREPORTFINALATTACH } from '../../entity/PROGRESSREPORTFINALATTACH.entity';
import { PROGRESSREPORTFINAL } from '../../entity/PROGRESSREPORTFINAL.entity';
import { TRNPMSPROPOSAL } from '../../entity/TRNPMSPROPOSAL.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PROGRESSREPORTSIXMONTH,
      PROGRESSREPORTMIDTERMATTACH,
      PROGRESSREPORTMIDTERM,
      PROGRESSREPORTYEARLY,
      PROGRESSREPORTYEARLYATTACH,
      PROGRESSREPORTFINALATTACH,
      PROGRESSREPORTFINAL,
      TRNPMSPROPOSAL,
    ]),
  ],
  controllers: [ProjectReportsController],
  providers: [ProjectReportsService],
})
export class ProjectReportsModule {}
