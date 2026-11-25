import * as moment from 'moment';
import { BadRequestException } from '@nestjs/common';

/**
 * Checks if a project proposal has passed its allowable duration (year lock).
 * e.g., created on 01/04/2026 with 24 months duration -> expires after 31/03/2028.
 */
export function isProjectYearPassed(rawProject: any): boolean {
  if (!rawProject) return false;

  const project = rawProject.fellowTran || rawProject.itemTran || rawProject.proposal || rawProject;

  let endDate: moment.Moment = null;

  // 1. If PROJECT_END_DATE is present
  if (project.PROJECT_END_DATE) {
    let parsed = moment(project.PROJECT_END_DATE, ['DD/MM/YYYY', 'YYYY-MM-DD', 'DD-MM-YYYY', moment.ISO_8601]);
    if (!parsed.isValid()) {
      parsed = moment(new Date(project.PROJECT_END_DATE));
    }
    if (parsed.isValid()) {
      endDate = parsed.clone().endOf('day');
    }
  }

  // 2. If no valid PROJECT_END_DATE, compute from start date / creation date + duration
  if (!endDate) {
    const rawStart = project.PROJECT_START_DATE || project.SANCTION_DATE || project.SYSADD_DATETIME || project.TRAN_DATE;
    const durationMonths = Number(project.PROJECT_PERIOD) || 12;

    if (rawStart) {
      let parsedStart = moment(rawStart, ['DD/MM/YYYY', 'YYYY-MM-DD', 'DD-MM-YYYY', moment.ISO_8601]);
      if (!parsedStart.isValid()) {
        parsedStart = moment(new Date(rawStart));
      }
      if (parsedStart.isValid()) {
        endDate = parsedStart.clone().add(durationMonths, 'months').subtract(1, 'day').endOf('day');
      }
    }
  }

  if (!endDate) return false;

  return moment().isAfter(endDate);
}

export function assertProjectYearNotPassed(project: any) {
  if (isProjectYearPassed(project)) {
    throw new BadRequestException('The project Year is passed');
  }
}
