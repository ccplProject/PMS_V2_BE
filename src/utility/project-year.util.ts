import { BadRequestException } from '@nestjs/common';

/**
 * Two-year project handling.
 *
 * A project is in "project year" 1 or 2 (TRNPMSPROPOSAL.PROJECT_YEAR). Item purchase / travel records carry the project
 * year they were created in (PROJECT_YEAR column). A record without a value (created before this feature) is year 1.
 * Once the PI closes year 1 (the project moves to year 2), every year-1 record is frozen - see assertYearOpen().
 */

/** Project year of a record (null / invalid -> 1). */
export function recordYear(record: any): number {
  const y = Number(record?.PROJECT_YEAR);
  return Number.isFinite(y) && y >= 1 ? y : 1;
}

/** Current project year of a proposal row (null / invalid -> 1). */
export function projectYearOf(proposal: any): number {
  return recordYear(proposal);
}

/** Current project year read from the database. */
export async function currentProjectYear(proposalRepo: any, tranNo: number): Promise<number> {
  const proposal = await proposalRepo.findOne({ where: { TRAN_NO: tranNo } });
  return projectYearOf(proposal);
}

/** Throws when the record belongs to a year that is already closed (record year < current project year). */
export function assertYearOpen(recYear: number, projectYear: number) {
  if (Number(recYear) < Number(projectYear)) {
    throw new BadRequestException('Year ' + recYear + ' of this project is closed. No changes are allowed in a closed year.');
  }
}
