/**
 * Evaluates whether a project has completed all required stages up through its final year
 * so that the Final Project Completion Report can be created and tracked across PMS.
 */
export function evaluateCompletionReadiness(proposal: any) {
  const numVal = (v: any): number => {
    const n = Number(String(v ?? '0').replace(/,/g, ''));
    return Number.isFinite(n) ? n : 0;
  };

  const proposedRows = proposal?.proposedBudget || [];
  const sanctionRows = proposal?.SanctionBudgetTran || [];
  const sancAmtRows = proposal?.sancamount || [];
  const fundingRows = proposal?.fundingAgency || [];

  const detectYearNum = (row: any): number => {
    const pYr = Number(row?.PROJECT_YEAR);
    if (pYr >= 1 && pYr <= 5) return pYr;
    const rawYr = String(row?.YEAR || '').trim();
    if (/^\d+$/.test(rawYr)) {
      const n = Number(rawYr);
      if (n >= 1 && n <= 5) return n;
    }
    return 1;
  };

  const allYearNums = [
    ...proposedRows.map(detectYearNum),
    ...sanctionRows.map(detectYearNum),
    ...sancAmtRows.map(detectYearNum),
    ...fundingRows.map((r: any) => (Number(r?.YEAR) >= 1 && Number(r?.YEAR) <= 5 ? Number(r.YEAR) : 1)),
  ];
  const maxBudgetYear = allYearNums.length ? Math.max(...allYearNums) : 1;
  const durationMonths = numVal(proposal?.PROJECT_PERIOD) || 12;
  const durationYears = Math.max(1, Math.ceil(durationMonths / 12));
  const expectedYears = Math.max(1, maxBudgetYear, durationYears);

  // Year-wise & total sanction calculation
  const year1SanctionBudget = sanctionRows
    .filter((r: any) => detectYearNum(r) === 1)
    .reduce((s: number, r: any) => s + numVal(r.ITEM_SANC_COST || r.ITEM_COST), 0);
  const year2SanctionBudget = sanctionRows
    .filter((r: any) => detectYearNum(r) >= 2)
    // NEW: the year-1 carry-forward is already added into the year-2 row's ITEM_SANC_COST when year 1 is closed; it is not "year 2 sanctioned"
    // money (the screen adds the year-1 balance again -> carry was counted twice: 25,000 + 10,000 shown as sanctioned, 45,000 available).
    .reduce((s: number, r: any) => s + Math.max(0, numVal(r.ITEM_SANC_COST || r.ITEM_COST) - numVal(r.CARRY_FORWARD)), 0);

  const sumYearAmt = sancAmtRows.reduce((s: number, r: any) => s + numVal(r.SANCTION_YEAR_AMOUNT), 0);
  const maxTotalAmt = sancAmtRows.reduce((m: number, r: any) => Math.max(m, numVal(r.TOTAL_SANCTION_AMT)), 0);
  const sanctionFromBudget = sanctionRows.reduce((s: number, r: any) => s + numVal(r.ITEM_SANC_COST || r.ITEM_COST), 0);
  const proposedTotal = proposedRows.reduce((s: number, r: any) => s + numVal(r.ITEM_COST), 0);
  const totalSanctioned =
    Math.max(sumYearAmt, maxTotalAmt) ||
    sanctionFromBudget ||
    proposedTotal ||
    numVal(proposal?.TRAN_AMOUNT);

  const payments = proposal?.paymentTran || [];
  const totalReceived = payments.reduce((s: number, r: any) => s + numVal(r.DEPOSIT_AMOUNT), 0);

  const itemBills = proposal?.ItemPurTranNo || [];
  const travelBills = proposal?.estTravelTranNo || [];
  const approvedItemExp = itemBills
    .filter((b: any) => Number(b.IS_APPROVED_FINANCE) === 1)
    .reduce((s: number, b: any) => s + numVal(b.ITEM_COST), 0);
  const approvedTravelExp = travelBills
    .filter((b: any) => Number(b.IS_APPROVED_FINANCE) === 1)
    .reduce((s: number, b: any) => s + numVal(b.ACTUAL_EXPENDITURE), 0);
  const totalExpenditure = approvedItemExp + approvedTravelExp;
  const unspentBalance = Math.max(0, totalReceived - totalExpenditure);

  const proposalApproved = Number(proposal?.STATUS_CODE) === 1;
  const sanctionApproved =
    Number(proposal?.FUNDING_AGENCY_STATUS) === 1 &&
    sanctionRows.length > 0 &&
    sanctionRows.every(
      (r: any) =>
        Number(r.STATUS_CODE) === 1 ||
        (Number(r.HOD_APPROVAL) === 1 && Number(r.DEPARTMENT_APPROVAL) === 1 && Number(r.TABLE_APPROVAL) === 1),
    );
  const budgetHeadMapped = (proposal?.budgethead || []).length > 0 && (proposal?.budgetTran || []).length > 0;

  const paymentsCompleted =
    payments.length > 0 &&
    (totalSanctioned > 0
      ? totalReceived + 0.01 >= totalSanctioned
      : payments.length >= expectedYears);

  const pendingItemRequests = (proposal?.itemTran || []).filter((r: any) => Number(r.STATUS_CODE) === 0).length;
  // NEW: a travel request rejected by the HOD (STATUS 0, HOD_APPROVAL 2) is not pending work
  const pendingTravelPlans = (proposal?.travelNameTran || []).filter((r: any) => Number(r.STATUS_CODE) === 0 && Number(r.HOD_APPROVAL) !== 2).length;
  const pendingItemBills = itemBills.filter(
    (b: any) => Number(b.IS_APPROVED_FINANCE) !== 1 && Number(b.IS_APPROVED_FINANCE) !== 2,
  ).length;
  const pendingTravelBills = travelBills.filter(
    (b: any) => Number(b.IS_APPROVED_FINANCE) !== 1 && Number(b.IS_APPROVED_FINANCE) !== 2,
  ).length;
  const pendingWorkCount = pendingItemRequests + pendingTravelPlans + pendingItemBills + pendingTravelBills;
  const permissionsAndBillsSettled = pendingWorkCount === 0;

  const yearlyReports = proposal?.yearReportTran || [];
  const hasFinalYearReportRow = yearlyReports.some((r: any) => Number(r.PROJECT_YEAR) >= expectedYears);
  const yearlyReportsCompleted =
    expectedYears >= 2
      ? yearlyReports.length >= expectedYears || hasFinalYearReportRow
      : yearlyReports.length >= 1;

  const checklist = [
    {
      key: 'proposalApproved',
      label: 'प्रस्ताव व चॅनेल अंतिम मंजुरी (Proposal & Channel Approved)',
      done: proposalApproved,
      detail: proposalApproved ? 'मंजूर (Approved)' : 'मंजुरी प्रलंबित',
    },
    {
      key: 'sanctionApproved',
      label: `${expectedYears >= 2 ? '१ ले व २ रे वर्ष' : '१ ले वर्ष'} सँक्शन व बजेट मंजुरी (Sanction & Year Budget)`,
      done: sanctionApproved,
      detail: sanctionApproved ? `मंजूर (${sanctionRows.length} बजेट बाबी)` : 'सँक्शन / बजेट मंजुरी अपूर्ण',
    },
    {
      key: 'budgetHeadMapped',
      label: 'कॅशबुक बजेट हेड व बँक खाते मॅपिंग (Cashbook Budget Head & Bank)',
      done: budgetHeadMapped,
      detail: budgetHeadMapped ? 'पूर्ण (Mapped)' : 'कॅशबुक बँक / बजेट हेड मॅपिंग बाकी',
    },
    {
      key: 'paymentsCompleted',
      label: `${expectedYears >= 2 ? 'अंतिम २ऱ्या वर्षापर्यंत' : ''} संपूर्ण निधी / अनुदान प्राप्ती (Grant Installments Received)`.trim(),
      done: paymentsCompleted,
      detail:
        totalSanctioned > 0
          ? `₹ ${totalReceived.toLocaleString('en-IN')} / ₹ ${totalSanctioned.toLocaleString('en-IN')} (${payments.length} पावती)`
          : `${payments.length}/${expectedYears} पावती`,
    },
    {
      key: 'permissionsAndBillsSettled',
      label: 'सर्व खरेदी / प्रवास परवानग्या व बिले निकाली (Permissions & Bills Settled)',
      done: permissionsAndBillsSettled,
      detail: permissionsAndBillsSettled
        ? 'कोणतेही प्रलंबित काम नाही'
        : `प्रलंबित: ${pendingItemRequests} खरेदी परवानगी, ${pendingTravelPlans} प्रवास परवानगी, ${pendingItemBills + pendingTravelBills} बिले`,
    },
    {
      key: 'yearlyReportsCompleted',
      label: `${expectedYears >= 2 ? '१ ले व २ रे वर्ष' : 'वार्षिक'} प्रगती अहवाल सादरीकरण (Yearly Progress Reports)`,
      done: yearlyReportsCompleted,
      detail: `${yearlyReports.length}/${expectedYears} वार्षिक अहवाल सादर`,
    },
  ];

  const missingSteps = checklist.filter((c) => !c.done).map((c) => `${c.label} (${c.detail})`);
  const finalReports = proposal?.finalReportTran || [];
  const alreadyCompleted = Number(proposal?.PROJECT_COMPLETION_STATUS) === 1 || finalReports.length > 0;
  const isEligibleForFinalReport = checklist.every((c) => c.done);

  return {
    TRAN_NO: proposal?.TRAN_NO,
    expectedYears,
    durationMonths,
    totalSanctioned,
    totalReceived,
    totalExpenditure,
    unspentBalance,
    year1SanctionBudget,
    year2SanctionBudget,
    paymentCount: payments.length,
    sixMonthCount: (proposal?.sixMonthTran || []).length,
    midTermCount: (proposal?.midTermTran || []).length,
    yearlyReportCount: yearlyReports.length,
    finalReportCount: finalReports.length,
    alreadyCompleted,
    isEligibleForFinalReport,
    checklist,
    missingSteps,
  };
}
