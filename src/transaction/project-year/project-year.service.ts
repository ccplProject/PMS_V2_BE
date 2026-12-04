import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import * as fs from 'fs';
import { TRNPMSPROPOSAL } from 'src/entity/TRNPMSPROPOSAL.entity';
import { TRNPMSPROPOSALPSANCTIONBUDGET } from 'src/entity/TRNPMSPROPOSALPSANCTIONBUDGET.entity';
import { SANCTIONAMOUNT } from 'src/entity/SANCTIONAMOUNT.entity';
import { REQUESTITEMPURCHASEPERMISSION } from 'src/entity/REQUESTITEMPURCHASEPERMISSION.entity';
import { ASACTUALITEMPURCHASE } from 'src/entity/ASACTUALITEMPURCHASE.entity';
import { TRAVELPLANAME } from 'src/entity/NAMETRAVELPLAN.entity';
import { ASACTUALTRAVELESTIMATE } from 'src/entity/ASACTUALTRAVELESTIMATE.entity';
import { PROJECTPAYMENT } from 'src/entity/PROJECTPAYMENT.entity';
import { MSTPROJECTITEMHEAD } from 'src/entity/MSTPROJECTITEMHEAD.entity';
import { recordYear } from 'src/utility/project-year.util';

/**
 * Closing year 1 of a two-year project (done by the PI).
 *  - checks that year 1 is really finished (UC + statement generated, nothing pending),
 *  - adds the unspent sanction of every head to the same head of year 2 (carry forward),
 *  - moves the project to year 2. After that every year-1 record is frozen (see project-year.util assertYearOpen).
 * This cannot be undone.
 */

const TRAVEL_HEAD = 3;
// Heads whose spending is not made through item purchase / travel requests, so the unspent amount cannot be worked out
// from the system: Manpower (fellowship), Overhead, Scientific Social Responsibility. Nothing is carried forward for them.
const NO_CARRY_HEADS = [2, 6, 7];

const num = (v: any) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const money = (n: number) => (Math.round(n * 100) / 100).toFixed(2);

@Injectable()
export class ProjectYearService {
  constructor(
    @InjectRepository(TRNPMSPROPOSAL) private readonly proposalRepo: Repository<TRNPMSPROPOSAL>,
    @InjectRepository(TRNPMSPROPOSALPSANCTIONBUDGET) private readonly sancBudgetRepo: Repository<TRNPMSPROPOSALPSANCTIONBUDGET>,
    @InjectRepository(SANCTIONAMOUNT) private readonly sancAmountRepo: Repository<SANCTIONAMOUNT>,
    @InjectRepository(REQUESTITEMPURCHASEPERMISSION) private readonly itemReqRepo: Repository<REQUESTITEMPURCHASEPERMISSION>,
    @InjectRepository(ASACTUALITEMPURCHASE) private readonly itemActRepo: Repository<ASACTUALITEMPURCHASE>,
    @InjectRepository(TRAVELPLANAME) private readonly planRepo: Repository<TRAVELPLANAME>,
    @InjectRepository(ASACTUALTRAVELESTIMATE) private readonly travelActRepo: Repository<ASACTUALTRAVELESTIMATE>,
    @InjectRepository(PROJECTPAYMENT) private readonly paymentRepo: Repository<PROJECTPAYMENT>,
    @InjectRepository(MSTPROJECTITEMHEAD) private readonly headRepo: Repository<MSTPROJECTITEMHEAD>,
  ) {}

  /** Projects of the logged-in PI that have a sanction. */
  async myProjects(empCode: number) {
    const projects = await this.proposalRepo.find({ where: { EMP_CODE: empCode }, order: { TRAN_NO: 'DESC' } });
    if (!projects.length) return [];
    const amounts = await this.sancAmountRepo.find({ where: { TRAN_NO: In(projects.map(p => p.TRAN_NO)) } });
    return projects
      .filter(p => amounts.some(a => Number(a.TRAN_NO) === Number(p.TRAN_NO)))
      .map(p => ({
        TRAN_NO: p.TRAN_NO,
        SHORT_NAME: p.SHORT_NAME,
        PROJECT_NAME: p.PROJECT_NAME,
        PROJECT_PERIOD: p.PROJECT_PERIOD,
        PROJECT_YEAR: recordYear(p),
        HAS_YEAR_2: amounts.some(a => Number(a.TRAN_NO) === Number(p.TRAN_NO) && recordYear(a) >= 2),
      }));
  }

  private async load(tranNo: number, userId: any) {
    const proposal = await this.proposalRepo.findOne({ where: { TRAN_NO: tranNo } });
    if (!proposal) throw new NotFoundException('Project ' + tranNo + ' was not found');
    if (userId != null && Number(proposal.EMP_CODE) !== Number(userId)) {
      throw new ForbiddenException('Only the PI of this project can do this');
    }
    return proposal;
  }

  /** What would happen if year 1 were closed now: blockers, carry-forward per head, cash position. */
  async preview(tranNo: number, userId: any) {
    const proposal = await this.load(tranNo, userId);
    const projectYear = recordYear(proposal);
    const blockers: string[] = [];

    const amounts = await this.sancAmountRepo.find({ where: { TRAN_NO: tranNo } });
    const hasYear2 = amounts.some(a => recordYear(a) >= 2);
    if (projectYear >= 2) blockers.push('Year 1 is already closed. The project is in year ' + projectYear + '.');
    if (!hasYear2) blockers.push('No second-year sanction exists for this project.');

    // UC and statement of expenditure of year 1 must have been generated
    let hasUc = false, hasStatement = false;
    try {
      const dir = 'upload/' + tranNo;
      if (fs.existsSync(dir)) {
        const files = await fs.promises.readdir(dir);
        hasUc = files.some(f => f.endsWith('_first_generatedfile.pdf'));
        hasStatement = files.some(f => f.endsWith('_first_generatedStatementExpenfile.pdf'));
      }
    } catch { /* treated as not generated */ }
    if (!hasUc) blockers.push('Year 1 Utilization Certificate (UC) is not generated yet.');
    if (!hasStatement) blockers.push('Year 1 Statement of Expenditure is not generated yet.');

    const year1 = (r: any) => recordYear(r) === 1;
    const itemReqs = (await this.itemReqRepo.find({ where: { TRAN_NO: tranNo } })).filter(year1);
    const itemActs = (await this.itemActRepo.find({ where: { TRAN_NO: tranNo } })).filter(year1);
    const plans = (await this.planRepo.find({ where: { TRAN_NO: tranNo } })).filter(year1);
    const travelActs = (await this.travelActRepo.find({ where: { TRAN_NO: tranNo } })).filter(year1);
    const approved = (r: any) => Number(r.IS_APPROVED_FINANCE) === 1;

    const itemInApproval = itemReqs.filter(r => Number(r.STATUS_CODE) === 0).length;
    const itemBillsPending = itemReqs.filter(r => Number(r.STATUS_CODE) === 1).filter(r => {
      const rows = itemActs.filter(a => Number(a.ITEM_PURCHASE_PERMISSION_ID) === Number(r.CODE));
      return rows.length === 0 || rows.some(a => !approved(a));
    }).length;
    // NEW: a travel request the HOD rejected keeps STATUS 0 but is not in the approval chain any more (it waits for the PI); it must not block closing the year
    const travelInApproval = plans.filter(p => Number(p.STATUS_CODE) === 0 && Number(p.HOD_APPROVAL) !== 2).length;
    const travelBillsPending = plans.filter(p => Number(p.STATUS_CODE) === 1).filter(p => {
      const rows = travelActs.filter(a => Number(a.TRAVEL_PERMISSION_ID) === Number(p.CODE));
      return rows.length === 0 || rows.some(a => !approved(a));
    }).length;
    if (itemInApproval) blockers.push(itemInApproval + ' item purchase request(s) are still in the approval chain.');
    if (itemBillsPending) blockers.push(itemBillsPending + ' approved item purchase request(s) have actual purchase / bills that are not yet approved by Finance.');
    if (travelInApproval) blockers.push(travelInApproval + ' travel request(s) are still in the approval chain.');
    if (travelBillsPending) blockers.push(travelBillsPending + ' approved travel request(s) have actual expenses that are not yet approved by Finance.');

    // spent in year 1 per head (finance approved only); travel always belongs to the Travel head
    const spent = new Map<number, number>();
    const addSpent = (head: number, amt: number) => spent.set(head, (spent.get(head) || 0) + amt);
    itemActs.filter(approved).forEach(a => addSpent(Number(a.ITEM_HEAD_CODE), num(a.ITEM_COST)));
    travelActs.filter(approved).forEach(a => addSpent(TRAVEL_HEAD, num(a.ACTUAL_EXPENDITURE)));

    // sanction per head and year (the last row of a sub-head and year wins, like the balance checks do)
    const sanc = await this.sancBudgetRepo.find({ where: { TRAN_NO: tranNo }, order: { CODE: 'ASC' } });
    const lastRows = new Map<string, TRNPMSPROPOSALPSANCTIONBUDGET>();
    sanc.forEach(r => lastRows.set(recordYear(r) + '|' + r.ITEM_HEAD_CODE + '|' + r.ITEM_SUB_HEAD_CODE, r));
    const heads = new Map<number, { y1: number; y2: number }>();
    lastRows.forEach(r => {
      const h = Number(r.ITEM_HEAD_CODE);
      const e = heads.get(h) || { y1: 0, y2: 0 };
      if (recordYear(r) === 1) e.y1 += num(r.ITEM_SANC_COST); else e.y2 += num(r.ITEM_SANC_COST);
      heads.set(h, e);
    });
    const names = heads.size ? await this.headRepo.find({ where: { CODE: In(Array.from(heads.keys())) } }) : [];
    const headRows = Array.from(heads.entries()).map(([head, e]) => {
      const y1Spent = spent.get(head) || 0;
      const carry = NO_CARRY_HEADS.includes(head) ? 0 : Math.max(0, e.y1 - y1Spent);
      return {
        HEAD_CODE: head,
        HEAD_NAME: (names.find(n => Number(n.CODE) === head)?.NAME || ('Head ' + head)).trim(),
        YEAR1_SANCTION: money(e.y1),
        YEAR1_SPENT: money(y1Spent),
        CARRY_FORWARD: money(carry),
        YEAR2_SANCTION: money(e.y2),
        YEAR2_TOTAL: money(e.y2 + carry),
        NO_CARRY: NO_CARRY_HEADS.includes(head),
      };
    });

    const payments = await this.paymentRepo.find({ where: { TRAN_NO: tranNo } });
    const received = payments.reduce((s, p) => s + num(p.DEPOSIT_AMOUNT), 0);
    const spentAll = [...(await this.itemActRepo.find({ where: { TRAN_NO: tranNo } })).filter(approved).map(a => num(a.ITEM_COST)),
      ...(await this.travelActRepo.find({ where: { TRAN_NO: tranNo } })).filter(approved).map(a => num(a.ACTUAL_EXPENDITURE))]
      .reduce((s, v) => s + v, 0);

    return {
      TRAN_NO: tranNo,
      SHORT_NAME: proposal.SHORT_NAME,
      PROJECT_NAME: proposal.PROJECT_NAME,
      PROJECT_YEAR: projectYear,
      CAN_CLOSE: blockers.length === 0,
      BLOCKERS: blockers,
      HEADS: headRows,
      TOTAL_CARRY_FORWARD: money(headRows.reduce((s, h) => s + num(h.CARRY_FORWARD), 0)),
      CASH: { DEPOSIT_RECEIVED: money(received), APPROVED_EXPENSE: money(spentAll), REMAINING: money(received - spentAll) },
      NOTE: 'Manpower (fellowship), Overhead and Scientific Social Responsibility heads are not carried forward automatically. '
        + 'Fellowship payments are not included in the cash figures.',
    };
  }

  /** Closes year 1: carry forward + move the project to year 2. All or nothing. Cannot be undone. */
  async close(tranNo: number, userId: any, userName: any) {
    const p = await this.preview(tranNo, userId);
    if (!p.CAN_CLOSE) {
      throw new BadRequestException({ statusCode: 400, message: 'Year 1 cannot be closed yet', blockers: p.BLOCKERS });
    }
    await this.proposalRepo.manager.transaction(async (m) => {
      const sancRepo = m.getRepository(TRNPMSPROPOSALPSANCTIONBUDGET);
      const sanc = await sancRepo.find({ where: { TRAN_NO: tranNo }, order: { CODE: 'ASC' } });
      let totalCarry = 0;
      for (const h of p.HEADS) {
        const carry = num(h.CARRY_FORWARD);
        if (carry <= 0) continue;
        totalCarry += carry;
        const y2Rows = sanc.filter(r => recordYear(r) >= 2 && Number(r.ITEM_HEAD_CODE) === h.HEAD_CODE);
        if (y2Rows.length) {
          const row = y2Rows[y2Rows.length - 1];
          await sancRepo.update({ CODE: row.CODE }, {
            ITEM_SANC_COST: money(num(row.ITEM_SANC_COST) + carry),
            ITEM_SANC_COST_TOTAL: money(num(row.ITEM_SANC_COST_TOTAL) + carry),
            CARRY_FORWARD: money(carry),
          } as any);
        } else {
          // the head has no sanction in year 2 (e.g. Equipment): create the row from the year-1 row of that head
          const y1Rows = sanc.filter(r => recordYear(r) === 1 && Number(r.ITEM_HEAD_CODE) === h.HEAD_CODE);
          const src = y1Rows[y1Rows.length - 1];
          const { CODE, ...rest } = src as any;
          await sancRepo.save(sancRepo.create({
            ...rest,
            YEAR: '2',
            PROJECT_YEAR: 2,
            ITEM_COST: '0.00',
            ITEM_SANC_COST: money(carry),
            ITEM_SANC_COST_TOTAL: money(carry),
            CARRY_FORWARD: money(carry),
            USER_NAME: userName,
          }) as any);
        }
      }
      // NOTE: SANCTION_YEAR_AMOUNT (what the funding agency sanctioned / pays) is NOT increased by the carry-forward. The carry-forward is the
      // project's own unspent money, already added to the head budget rows above. Adding it here made the project look as if more money had to be
      // received than the agency sanctioned (Finance Process list never cleared, completion check 'payments received' could never be true).
      await m.getRepository(TRNPMSPROPOSAL).update({ TRAN_NO: tranNo }, { PROJECT_YEAR: 2 } as any);
    });
    return { closed: true, TRAN_NO: tranNo, PROJECT_YEAR: 2, TOTAL_CARRY_FORWARD: p.TOTAL_CARRY_FORWARD };
  }
}
