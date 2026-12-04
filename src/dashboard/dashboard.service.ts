import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, In, Repository } from 'typeorm';
import { TRNPMSPROPOSALFUNDINGAGENCIES } from 'src/entity/TRNPMSPROPOSALFUNDINGAGENCIES.entity';
import { REQUESTITEMPURCHASEPERMISSION } from '../entity/REQUESTITEMPURCHASEPERMISSION.entity';
import { REQUESTITEMPURCHASEPERMISSIONATTACH } from '../entity/REQUESTITEMPURCHASEPERMISSIONATTACH.entity';
import { REQUESTTRAVELPERMISSION } from '../entity/REQUESTTRAVELPERMISSION.entity';
import { REQUESTTRAVELPERMISSIONATTACH } from '../entity/REQUESTTRAVELPERMISSIONATTACH.entity';
import { TRNPMSPROPOSAL } from '../entity/TRNPMSPROPOSAL.entity';
import { TRNPMSPROPOSALPSANCTIONBUDGET } from '../entity/TRNPMSPROPOSALPSANCTIONBUDGET.entity';
import { MSTFELLOW } from '../entity/MSTFELLOW.entity';
import { FELLOWPAYMENT } from '../entity/FELLOWPAYMENT.entity';
import { PaginationOptionsInterface } from 'src/pagination/pagination.option.interface';
import { Pagination } from './funding-agency-pagination/pagination';
import { MSTFUNDINGAGENCY } from 'src/entity/MSTFUNDINGAGENCY.entity';
import { MSTCOMMDEPARTMENT } from 'src/entity/MSTCOMMDEPARTMENT.entity';
import { Pagination1 } from './department-pagination/pagination';
import { Pagination2 } from './scheme-pagination/pagination';
import { MSTSCHEME } from 'src/entity/MSTSCHEME.entity';
import { Pagination3 } from './pi-pagination/pagination';
import { MSTEMPROLEDEFINE } from 'src/entity/MSTEMPROLEDEFINE.entity';
import { Pagination4 } from './proposal-pagination/pagination';
import { TRAVELPLANAME } from 'src/entity/NAMETRAVELPLAN.entity';
import { TRNPMSPROPOSALCHANNEL } from '../entity/TRNPMSPROPOSALCHANNEL.entity'
import { MSTCOMMEMPLOYEE } from '../entity/MSTCOMMEMPLOYEE.entity';


@Injectable()
export class DashboardService {

    constructor(
        @InjectRepository(TRNPMSPROPOSAL) private readonly TRNPMSPROPOSALRepository: Repository<TRNPMSPROPOSAL>,
        @InjectRepository(TRNPMSPROPOSALFUNDINGAGENCIES) private readonly TRNPMSPROPOSALFUNDINGAGENCIESRepository: Repository<TRNPMSPROPOSALFUNDINGAGENCIES>,
        @InjectRepository(FELLOWPAYMENT) private readonly FELLOWPAYMENTRepository: Repository<FELLOWPAYMENT>,
        @InjectRepository(TRNPMSPROPOSALPSANCTIONBUDGET) private readonly TRNPMSPROPOSALPSANCTIONBUDGETRepository: Repository<TRNPMSPROPOSALPSANCTIONBUDGET>,
        @InjectRepository(MSTFELLOW) private readonly MSTFELLOWRepository: Repository<MSTFELLOW>,
        @InjectRepository(REQUESTTRAVELPERMISSIONATTACH) private readonly REQUESTTRAVELPERMISSIONATTACHRepository: Repository<REQUESTTRAVELPERMISSIONATTACH>,
        @InjectRepository(REQUESTTRAVELPERMISSION) private readonly REQUESTTRAVELPERMISSIONRepository: Repository<REQUESTTRAVELPERMISSION>,
        @InjectRepository(REQUESTITEMPURCHASEPERMISSIONATTACH) private readonly REQUESTITEMPURCHASEPERMISSIONATTACHRepository: Repository<REQUESTITEMPURCHASEPERMISSIONATTACH>,
        @InjectRepository(REQUESTITEMPURCHASEPERMISSION) private readonly REQUESTITEMPURCHASEPERMISSIONRepository: Repository<REQUESTITEMPURCHASEPERMISSION>,
        @InjectRepository(MSTFUNDINGAGENCY) private readonly MSTFUNDINGAGENCYRepository: Repository<MSTFUNDINGAGENCY>,
        @InjectRepository(MSTCOMMDEPARTMENT) private readonly MSTCOMMDEPARTMENTYRepository: Repository<MSTCOMMDEPARTMENT>,
        @InjectRepository(MSTSCHEME) private readonly MSTSCHEMERepository: Repository<MSTSCHEME>,
        @InjectRepository(MSTEMPROLEDEFINE) private readonly MSTEMPROLEDEFINERepository: Repository<MSTEMPROLEDEFINE>,
        @InjectRepository(TRAVELPLANAME) private readonly TRAVELPLANAMERepository: Repository<TRAVELPLANAME>,
        @InjectRepository(TRNPMSPROPOSALCHANNEL) private readonly TRNPMSPROPOSALCHANNELRepository: Repository<TRNPMSPROPOSALCHANNEL>,
    ) { }

    private parseOptionalInt(val: any): number | null {
        if (val === undefined || val === null) return null;
        const trimmed = String(val).trim();
        if (trimmed === '') return null;
        const n = Number(trimmed);
        return Number.isFinite(n) ? n : null;
    }

    //total projects for user and PI/HOD
    async totalProjectEmp(data) {
        const empCode = this.parseOptionalInt(data?.value);
        if (empCode === null) {
            return {
                total: 0, pending: 0, rejHod: 0, rejected: 0, approve: 0,
                pendingTravel: 0, rejectHodTravel: 0, approveTravel: 0,
                pendingequipment: 0, rejectHodequipment: 0, approveequipment: 0
            };
        }

        let total = 0
        total = await this.TRNPMSPROPOSALRepository.count({ where: { EMP_CODE: empCode } })

        let pending = 0
        pending = await this.TRNPMSPROPOSALRepository.count({ where: { EMP_CODE: empCode, STATUS_CODE: 0 } })

        let rejHod = 0
        rejHod = await this.TRNPMSPROPOSALRepository.count({ where: { EMP_CODE: empCode, HOD_APPROVAL: 2 } })

        let rejected = 0
        rejected = await this.TRNPMSPROPOSALRepository.count({ where: { EMP_CODE: empCode, STATUS_CODE: 2 } })

        let approve = 0
        approve = await this.TRNPMSPROPOSALRepository.count({ where: { EMP_CODE: empCode, STATUS_CODE: 1 } })

        let pendingTravel = 0
        pendingTravel = await this.TRAVELPLANAMERepository.count({ where: { EMP_CODE: empCode, STATUS_CODE: 0, HOD_APPROVAL: In([0, 1]) } })

        let rejectHodTravel = 0
        rejectHodTravel = await this.TRAVELPLANAMERepository.count({ where: { EMP_CODE: empCode, HOD_APPROVAL: 2 } })

        let approveTravel = 0
        approveTravel = await this.TRAVELPLANAMERepository.count({ where: { EMP_CODE: empCode, STATUS_CODE: 1 } })

        let pendingequipment = 0
        pendingequipment = await this.REQUESTITEMPURCHASEPERMISSIONRepository.count({ where: { EMP_CODE: empCode, STATUS_CODE: 0 } })

        let rejectHodequipment = 0
        rejectHodequipment = await this.REQUESTITEMPURCHASEPERMISSIONRepository.count({ where: { EMP_CODE: empCode, HOD_APPROVAL: 2 } })

        let approveequipment = 0
        approveequipment = await this.REQUESTITEMPURCHASEPERMISSIONRepository.count({ where: { EMP_CODE: empCode, STATUS_CODE: 1 } })


        // NEW (additive): PI's sanctioned projects where Finance has recorded a deposit -> PI can now raise Travel / Item requests
        const piSanctioned = await this.TRNPMSPROPOSALRepository.find({ where: { EMP_CODE: empCode, STATUS_CODE: 1 }, relations: ['paymentTran'], select: ['TRAN_NO'] });
        const fundReceived = piSanctioned.filter(x => (x['paymentTran'] || []).some((r: any) => Number(String(r.DEPOSIT_AMOUNT ?? 0).replace(/,/g, '')) > 0)).length;

        return {
            total, pending, rejHod, rejected, approve, pendingTravel, rejectHodTravel, approveTravel, pendingequipment, rejectHodequipment, approveequipment, fundReceived
        }
    }

    async totalProjectHOD(data) {
        const deptCode = this.parseOptionalInt(data?.value);
        const matchesDept = (val: any) =>
            val != null && deptCode !== null && Number(val) === deptCode;

        const deptProposals = deptCode !== null ? await this.TRNPMSPROPOSALRepository.find({
            where: { DEPT_CODE: deptCode },
            select: ['TRAN_NO', 'HOD_APPROVAL', 'CHANNEL_APPROVAL_ALLOCATION', 'FUNDING_AGENCY_STATUS', 'STATUS_CODE']
        }) : [];

        // Proposal is rejected if rejected at any stage (HOD, Clerk/Table, Channel, or Funding Agency).
        const isRejectedProposal = (p: any) =>
            p.STATUS_CODE == 2 ||
            p.HOD_APPROVAL == 2 ||
            p.CHANNEL_APPROVAL_ALLOCATION == 2 ||
            p.FUNDING_AGENCY_STATUS == 2;

        const total = deptProposals.length;
        const rejHod = deptProposals.filter(p => p.HOD_APPROVAL == 2).length;
        const rejClerk = deptProposals.filter(p => p.CHANNEL_APPROVAL_ALLOCATION == 2).length;
        const rejected = deptProposals.filter(isRejectedProposal).length;
        const pending = deptProposals.filter(p => !isRejectedProposal(p) && p.HOD_APPROVAL == 0 && p.STATUS_CODE == 0).length;
        const approve = deptProposals.filter(p => !isRejectedProposal(p) && (p.HOD_APPROVAL == 1 || p.STATUS_CODE == 1)).length;

        const isRejectedReq = (r: any) =>
            r.STATUS_CODE == 2 ||
            r.HOD_APPROVAL == 2 ||
            r.CHANNEL_APPROVAL_ALLOCATION == 2;

        const allTravel = await this.TRAVELPLANAMERepository.find({
            relations: ['travelNameTran'],
            order: { CODE: 'DESC' }
        });
        const deptTravel = allTravel.filter(t => matchesDept(t?.travelNameTran?.['DEPT_CODE']));
        const pendingTravel = deptTravel.filter(t => !isRejectedReq(t) && t.HOD_APPROVAL == 0 && t.STATUS_CODE == 0).length;
        const rejectHodTravel = deptTravel.filter(t => t.HOD_APPROVAL == 2).length;
        const rejectClerkTravel = deptTravel.filter(t => t.CHANNEL_APPROVAL_ALLOCATION == 2).length;
        const rejectedTravel = deptTravel.filter(isRejectedReq).length;
        const approveTravel = deptTravel.filter(t => !isRejectedReq(t) && t.STATUS_CODE == 1).length;

        const allEquip = await this.REQUESTITEMPURCHASEPERMISSIONRepository.find({
            relations: ['itemTran', 'itemTran.department'],
            order: { CODE: 'DESC' }
        });
        const deptEquip = allEquip.filter(e =>
            matchesDept(e?.['itemTran']?.['DEPT_CODE'] ?? e?.['itemTran']?.['department']?.['CODE'])
        );
        const pendingequipment = deptEquip.filter(e => !isRejectedReq(e) && e.HOD_APPROVAL == 0 && e.STATUS_CODE == 0).length;
        const rejectHodequipment = deptEquip.filter(e => e.HOD_APPROVAL == 2).length;
        const rejectClerkequipment = deptEquip.filter(e => e.CHANNEL_APPROVAL_ALLOCATION == 2).length;
        const rejectedequipment = deptEquip.filter(isRejectedReq).length;
        const approveequipment = deptEquip.filter(e => !isRejectedReq(e) && e.STATUS_CODE == 1).length;

        return {
            total,
            pending,
            rejHod,
            rejClerk,
            rejected,
            approve,
            pendingTravel,
            rejectHodTravel,
            rejectClerkTravel,
            rejectedTravel,
            approveTravel,
            pendingequipment,
            rejectHodequipment,
            rejectClerkequipment,
            rejectedequipment,
            approveequipment
        };
    }

    async totalProjectTable(data) {
        const tblVal = this.parseOptionalInt(data?.value);
        if (tblVal === null) {
            return {
                total: 0, pending: 0, rejSup: 0, rejClerk: 0, rejFromSup: 0, rejected: 0, approve: 0,
                pendingTravel: 0, rejectSupTravel: 0, approveTravel: 0,
                pendingequipment: 0, rejectSupequipment: 0, approveequipment: 0
            };
        }

        // Pending proposals for Clerk: HOD approved (1), pending at table (0) OR returned back by Superintendent (CHANNEL_APPROVAL_ALLOCATION=2, STATUS_CODE=2)
        let pendingFresh = await this.TRNPMSPROPOSALRepository.count({
            where: { DEPARTMENT_ALLOCATED_TABLE: tblVal, HOD_APPROVAL: 1, CHANNEL_APPROVAL_ALLOCATION: 0, STATUS_CODE: 0 }
        });

        let rejFromSup = await this.TRNPMSPROPOSALRepository.count({
            where: { DEPARTMENT_ALLOCATED_TABLE: tblVal, HOD_APPROVAL: 1, CHANNEL_APPROVAL_ALLOCATION: 2, STATUS_CODE: 2 }
        });

        let pending = pendingFresh + rejFromSup;

        // Approved proposals by Clerk (allocated to channel = 1)
        let approve = await this.TRNPMSPROPOSALRepository.count({
            where: { DEPARTMENT_ALLOCATED_TABLE: tblVal, CHANNEL_APPROVAL_ALLOCATION: 1 }
        });

        // Rejected proposals by Clerk returned to HOD (channel allocation = 2, STATUS_CODE = 0)
        let rejClerk = await this.TRNPMSPROPOSALRepository.count({
            where: { DEPARTMENT_ALLOCATED_TABLE: tblVal, CHANNEL_APPROVAL_ALLOCATION: 2, STATUS_CODE: 0 }
        });

        let rejSup = rejClerk;
        let rejected = rejClerk;
        let total = pending + approve + rejClerk;

        let pendingTravel = 0;
        pendingTravel = await this.TRAVELPLANAMERepository.count({
            where: [
                { DEPARTMENT_ALLOCATED_TABLE: String(data.value) as any, CHANNEL_APPROVAL_ALLOCATION: 0, STATUS_CODE: 0 },
                { DEPARTMENT_ALLOCATED_TABLE: tblVal as any, CHANNEL_APPROVAL_ALLOCATION: 0, STATUS_CODE: 0 },
                // NEW: returned by Superintendent, waiting for the Clerk
                { DEPARTMENT_ALLOCATED_TABLE: String(data.value) as any, CHANNEL_APPROVAL_ALLOCATION: 2, STATUS_CODE: 2, HOD_APPROVAL: 1 },
                { DEPARTMENT_ALLOCATED_TABLE: tblVal as any, CHANNEL_APPROVAL_ALLOCATION: 2, STATUS_CODE: 2, HOD_APPROVAL: 1 }
            ]
        });

        let rejectSupTravel = 0;
        rejectSupTravel = await this.TRAVELPLANAMERepository.count({
            where: [
                { DEPARTMENT_ALLOCATED_TABLE: String(data.value) as any, CHANNEL_APPROVAL_ALLOCATION: 2 },
                { DEPARTMENT_ALLOCATED_TABLE: tblVal as any, CHANNEL_APPROVAL_ALLOCATION: 2 }
            ]
        });

        let approveTravel = 0;
        approveTravel = await this.TRAVELPLANAMERepository.count({
            where: [
                { DEPARTMENT_ALLOCATED_TABLE: String(data.value) as any, CHANNEL_APPROVAL_ALLOCATION: 1 },
                { DEPARTMENT_ALLOCATED_TABLE: tblVal as any, CHANNEL_APPROVAL_ALLOCATION: 1 }
            ]
        });

        let pendingequipment = 0;
        var object = {};
        object['CHANNEL_APPROVAL_ALLOCATION'] = 0;
        object['STATUS_CODE'] = 0;
        let tempData = await this.REQUESTITEMPURCHASEPERMISSIONRepository.find({
            relations: ['itemTran'],
            where: object,
            order: { CODE: 'DESC' }
        });
        let count = 0;
        if (tempData.length != 0) {
            for (let i = 0; i <= tempData.length - 1; i++) {
                if (data.value == tempData[i]['itemTran']?.['DEPARTMENT_ALLOCATED_TABLE']) {
                    count++;
                }
            }
        }
        pendingequipment = count;

        let rejectSupequipment = 0;
        var objectRe = {};
        objectRe['CHANNEL_APPROVAL_ALLOCATION'] = 2;
        let tempDatare = await this.REQUESTITEMPURCHASEPERMISSIONRepository.find({
            relations: ['itemTran'],
            where: objectRe,
            order: { CODE: 'DESC' }
        });
        let countre = 0;
        if (tempDatare.length != 0) {
            for (let i = 0; i <= tempDatare.length - 1; i++) {
                if (data.value == tempDatare[i]['itemTran']?.['DEPARTMENT_ALLOCATED_TABLE']) {
                    countre++;
                }
            }
        }
        rejectSupequipment = countre;

        let approveequipment = 0;
        var objectApp = {};
        objectApp['CHANNEL_APPROVAL_ALLOCATION'] = 1;
        let tempDataapp = await this.REQUESTITEMPURCHASEPERMISSIONRepository.find({
            relations: ['itemTran'],
            where: objectApp,
            order: { CODE: 'DESC' }
        });
        let countapp = 0;
        if (tempDataapp.length != 0) {
            for (let i = 0; i <= tempDataapp.length - 1; i++) {
                if (data.value == tempDataapp[i]['itemTran']?.['DEPARTMENT_ALLOCATED_TABLE']) {
                    countapp++;
                }
            }
        }
        approveequipment = countapp;

        return {
            total, pending, rejSup, rejClerk, rejFromSup, rejected, approve, pendingTravel, rejectSupTravel, approveTravel, pendingequipment, rejectSupequipment, approveequipment
        };
    }

    // =====================================================================================================
    // NEW (read-only): how long pending items have been waiting. Uses the same "pending" definitions as the
    // dashboard counts (totalProjectChannel). Nothing is written or changed.
    // =====================================================================================================
    async aging() {
        const now = Date.now();
        const days = (d: any) => Math.max(0, Math.floor((now - new Date(d).getTime()) / 86400000));
        const bucketOf = (n: number) => (n <= 7 ? 0 : n <= 15 ? 1 : n <= 30 ? 2 : n <= 60 ? 3 : 4);
        const build = (key: string, label: string, link: string, rows: { ref: string; title: string; date: any }[]) => {
            const items = rows.filter(r => r.date).map(r => ({ ref: r.ref, title: r.title, days: days(r.date) })).sort((a, b) => b.days - a.days);
            const buckets = [0, 0, 0, 0, 0];
            items.forEach(i => buckets[bucketOf(i.days)]++);
            return { key, label, link, total: rows.length, buckets, oldestDays: items.length ? items[0].days : 0, overdue: items.filter(i => i.days > 30).length, oldest: items.slice(0, 5) };
        };
        const proposals = await this.TRNPMSPROPOSALRepository.find({ where: { STATUS_CODE: 0 }, select: ['TRAN_NO', 'SHORT_NAME', 'PROJECT_NAME', 'SYSADD_DATETIME'] });
        const agency = await this.TRNPMSPROPOSALRepository.find({ where: { STATUS_CODE: 1, FUNDING_AGENCY_STATUS: 0 }, select: ['TRAN_NO', 'SHORT_NAME', 'PROJECT_NAME', 'SYSADD_DATETIME'] });
        const travel = await this.TRAVELPLANAMERepository.find({ where: { STATUS_CODE: 0 }, select: ['CODE', 'TRAN_NO', 'EMP_CODE', 'SYSADD_DATETIME'] });
        const equip = await this.REQUESTITEMPURCHASEPERMISSIONRepository.find({ where: { STATUS_CODE: 0 }, select: ['CODE', 'TRAN_NO', 'EMP_CODE', 'SYSADD_DATETIME'] });
        return {
            generatedAt: new Date(),
            bucketLabels: ['0-7 days', '8-15 days', '16-30 days', '31-60 days', '60+ days'],
            categories: [
                build('proposal', 'Proposals pending', '/MyProjectProposal/deptApproval', proposals.map(r => ({ ref: '#' + r.TRAN_NO, title: (r.PROJECT_NAME || '') + (r.SHORT_NAME ? ' - ' + r.SHORT_NAME : ''), date: r.SYSADD_DATETIME }))),
                build('agency', 'Pending at funding agency', '/fundingproposal/ForwaredToFundingAgency', agency.map(r => ({ ref: '#' + r.TRAN_NO, title: (r.PROJECT_NAME || '') + (r.SHORT_NAME ? ' - ' + r.SHORT_NAME : ''), date: r.SYSADD_DATETIME }))),
                build('travel', 'Travel permissions pending', '/proposalpermissions/pendingTravelPermissionsApprovalChannel', travel.map(r => ({ ref: 'Project #' + r.TRAN_NO, title: 'Travel request #' + r.CODE, date: r.SYSADD_DATETIME }))),
                build('equipment', 'Equipment permissions pending', '/proposalpermissions/pendingItemPermissionApprovalChannel', equip.map(r => ({ ref: 'Project #' + r.TRAN_NO, title: 'Equipment request #' + r.CODE, date: r.SYSADD_DATETIME }))),
            ],
        };
    }

    async totalProjectChannel(data) {

        let total = 0
        total = await this.TRNPMSPROPOSALRepository.count()

        let pendingChannel = 0
        pendingChannel = await this.TRNPMSPROPOSALRepository.count({ where: { STATUS_CODE: 0 } })

        let approveChannel = 0
        approveChannel = await this.TRNPMSPROPOSALRepository.count({ where: { STATUS_CODE: 1 } })

        let pendingfundingAgency = 0
        pendingfundingAgency = await this.TRNPMSPROPOSALRepository.count({ where: { STATUS_CODE: 1, FUNDING_AGENCY_STATUS: 0 } })

        let approvefundingAgency = 0
        approvefundingAgency = await this.TRNPMSPROPOSALRepository.count({ where: { STATUS_CODE: 1, FUNDING_AGENCY_STATUS: 1 } })

        let pendingBudgetHead = 0
        let temppendingBudgetHead = await this.TRNPMSPROPOSALRepository.find({ relations: ['SanctionBudgetTran'] })
        let pbcount = 0
        if (temppendingBudgetHead.length != 0) {
            for (let i = 0; i <= temppendingBudgetHead.length - 1; i++) {
                if (temppendingBudgetHead[i]['SanctionBudgetTran'].length == 0) {
                    pbcount++
                }
            }
        }
        pendingBudgetHead = pbcount

        let tottravelPermission = 0
        tottravelPermission = await this.TRAVELPLANAMERepository.count()

        let pendingtravelPermission = 0
        pendingtravelPermission = await this.TRAVELPLANAMERepository.count({ where: { STATUS_CODE: 0 } })

        let approveTravelPermission = 0
        approveTravelPermission = await this.TRAVELPLANAMERepository.count({ where: { STATUS_CODE: 1 } })

        let totEquiPermission = 0
        totEquiPermission = await this.REQUESTITEMPURCHASEPERMISSIONRepository.count()

        let penEquiPermission = 0
        penEquiPermission = await this.REQUESTITEMPURCHASEPERMISSIONRepository.count({ where: { STATUS_CODE: 0 } })


        let approveEquPermission = await this.REQUESTITEMPURCHASEPERMISSIONRepository.count({ where: { STATUS_CODE: 1 } })

        // ---------------- NEW: stage-wise counts (additive). They use exactly the same filters as the list pages, so that the
        // number on the dashboard card = the number of rows the linked page shows.
        const pendingAtHod = await this.TRNPMSPROPOSALRepository.count({ where: { STATUS_CODE: 0, HOD_APPROVAL: 0 } })
        const rejectedByHod = await this.TRNPMSPROPOSALRepository.count({ where: { STATUS_CODE: 0, HOD_APPROVAL: 2 } })
        const rejectedByChannel = await this.TRNPMSPROPOSALRepository.count({ where: { STATUS_CODE: 2 } })
        // "Proposal Pending For Approval" page (/proposal/departmentApprove)
        const channelProposals = await this.TRNPMSPROPOSALRepository.find({
            where: { STATUS_CODE: 0, CHANNEL_APPROVAL_ALLOCATION: 1 },
            relations: ['channel']
        });
        const pendingAtChannelStage = channelProposals.length;

        let atSuperintendent = 0;
        let atAR = 0;
        let atDR = 0;
        let atPVC = 0;
        let atVC = 0;

        channelProposals.forEach(p => {
            const ch = [...(p.channel || [])].sort((a: any, b: any) => Number(a.CODE || 0) - Number(b.CODE || 0));
            const lastCh = ch[ch.length - 1];
            const lastP = Number(lastCh?.Priority || 0);
            const lastS = Number(lastCh?.STATUS_CODE || 0);
            if (ch.length === 0 || (lastP === 9 && lastS === 2)) {
                atSuperintendent++;
            } else if (lastS === 1 && lastP === 9) {
                atAR++;
            } else if (lastS === 1 && lastP === 10) {
                atDR++;
            } else if (lastS === 1 && lastP === 11) {
                atPVC++;
            } else if (lastS === 1 && lastP === 12) {
                atVC++;
            }
        });
        // NEW (additive): proposals rejected by a higher channel officer go back to the previous officer
        // (AR rejects -> Superintendent, DR -> AR, ...). returnedTo[p] = count waiting for the officer with Priority p.
        const returnedTo: Record<number, number> = {};
        const chRejected = await this.TRNPMSPROPOSALRepository.find({ where: { STATUS_CODE: 2 }, relations: ['channel'] });
        chRejected.forEach(p => {
            const ch = [...(p.channel || [])].sort((a: any, b: any) => Number(a.CODE || 0) - Number(b.CODE || 0));
            const lastCh = ch[ch.length - 1];
            const lp = Number(lastCh?.Priority || 0);
            if (lastCh && Number(lastCh.STATUS_CODE) === 2 && lp > 9) {
                returnedTo[lp - 1] = (returnedTo[lp - 1] || 0) + 1;
            }
        });
        // NEW (additive): same filter as the cashbook "Funding Sanctioned Projects" list (statusZerocash):
        // sanction approved, agency approved, budget head / bank not yet entered
        const cashbookRows = await this.TRNPMSPROPOSALRepository.find({ where: { STATUS_CODE: 1, FUNDING_AGENCY_STATUS: 1 }, relations: ['budgetTran'], select: ['TRAN_NO'] });
        const cashbookPending = cashbookRows.filter(x => !x['budgetTran'] || x['budgetTran'].length == 0).length;
        const returnedToSup = returnedTo[9] || 0, returnedToAR = returnedTo[10] || 0, returnedToDR = returnedTo[11] || 0, returnedToPVC = returnedTo[12] || 0;
        // "Forwared To Funding Agency" page (/proposal/fundingStatusZero): approved, agency status 0 and NOT yet in the forwarding table
        const agencyPending = await this.TRNPMSPROPOSALRepository.find({ where: { STATUS_CODE: 1, FUNDING_AGENCY_STATUS: 0 }, select: ['TRAN_NO'] })
        const forwarded = agencyPending.length ? await this.TRNPMSPROPOSALFUNDINGAGENCIESRepository.find({ where: { TRAN_NO: In(agencyPending.map(x => x.TRAN_NO)) }, select: ['TRAN_NO'] }) : []
        const forwardedSet = new Set(forwarded.map(x => x.TRAN_NO))
        const agencyToForward = agencyPending.filter(x => !forwardedSet.has(x.TRAN_NO)).length
        const agencyAwaiting = agencyPending.length - agencyToForward
        // travel / equipment: "pending at channel" page filters (CHANNEL_APPROVAL_ALLOCATION = 1)
        const travelAtChannel = await this.TRAVELPLANAMERepository.count({ where: { CHANNEL_APPROVAL_ALLOCATION: 1, STATUS_CODE: 0 } })
        const equipAtChannel = await this.REQUESTITEMPURCHASEPERMISSIONRepository.count({ where: { CHANNEL_APPROVAL_ALLOCATION: 1, STATUS_CODE: 0 } })
        // approved by funding agency but no sanction budget / budget head created yet
        const agencyApproved = await this.TRNPMSPROPOSALRepository.find({ where: { STATUS_CODE: 1, FUNDING_AGENCY_STATUS: 1 }, relations: ['SanctionBudgetTran'], select: ['TRAN_NO'] })
        const budgetHeadToCreate = agencyApproved.filter(x => !x['SanctionBudgetTran'] || x['SanctionBudgetTran'].length == 0).length

        return {
            total, pendingChannel, approveChannel, pendingfundingAgency, approvefundingAgency, tottravelPermission, pendingtravelPermission, approveTravelPermission, pendingBudgetHead, totEquiPermission, penEquiPermission, approveEquPermission,
            pendingAtHod, rejectedByHod, rejectedByChannel, pendingAtChannelStage, agencyToForward, agencyAwaiting, travelAtChannel, equipAtChannel, budgetHeadToCreate,
            atSuperintendent, atAR, atDR, atPVC, atVC,
            cashbookPending, returnedToSup, returnedToAR, returnedToDR, returnedToPVC
        }
    }









    //pending project approval
    async pendingProjectsApproval(data) {
        let object = {}
        object[`${data.Column}`] = data.value

        if (data.value == undefined) {
            let object1 = {}
            object1['STATUS_CODE'] = 0
            let [projects, recordsTotal] = await this.TRNPMSPROPOSALRepository.findAndCount({
                where: object1
            })
            return recordsTotal
        } else {
            object['STATUS_CODE'] = 0
            let [projects, recordsTotal] = await this.TRNPMSPROPOSALRepository.findAndCount({
                where: object
            })
            return recordsTotal
        }



    }

    //pending travel permission
    async pendingTravelPermission(data) {
        let object = {}
        // object[`${data.Column}`] = data.value
        object['TRAN_NO'] = data
        object['STATUS_CODE'] = 0
        let [projects, recordsTotal] = await this.REQUESTTRAVELPERMISSIONRepository.findAndCount({
            where: object
        })
        return recordsTotal
    }

    //pending equipment purchase
    async pendingEquipPurchase(data) {
        let object = {}
        // object[`${data.Column}`] = data.value
        object['TRAN_NO'] = data
        object['STATUS_CODE'] = 0
        let [projects, recordsTotal] = await this.REQUESTITEMPURCHASEPERMISSIONRepository.findAndCount({
            where: object
        })
        return recordsTotal
    }

    //pending fellowship request
    async pendingFellowRequest(data) {
        let object = {}
        // object[`${data.Column}`] = data.value
        object['TRAN_NO'] = data
        object['STATUS_CODE'] = 0
        let [projects, recordsTotal] = await this.MSTFELLOWRepository.findAndCount({
            where: object
        })
        return recordsTotal
    }

    //dashboard for technical Committee
    async techComittee(data) {
        let object = {}
        object[`${data.Column}`] = data.value
        let [projects, totalProjects] = await this.TRNPMSPROPOSALRepository.findAndCount({
            where: object
        })
        let pendingEquipPurchaseApproval: number = 0
        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((projects).map(async (element) => {
            let equip = await this.pendingEquipPurchaseApproval(element.TRAN_NO)
            pendingEquipPurchaseApproval = pendingEquipPurchaseApproval + equip
        }));
        let obj = {
            totalProject: totalProjects,
            pendingEquipPurchaseApproval: pendingEquipPurchaseApproval
        }
        return obj
    }

    //pending equipment purchase approval
    async pendingEquipPurchaseApproval(data) {
        let object = {}
        object['TRAN_NO'] = data
        object['IS_APPROVED_TECHNICALC'] = 0
        let [projects, pendingEquipPurchaseApproval] = await this.REQUESTITEMPURCHASEPERMISSIONRepository.findAndCount({
            where: object
        })
        return pendingEquipPurchaseApproval
    }

    //finance dept
    async financeDept(data) {
        let object = {}
        data.Column = 'EMP_CODE';
        object[`${data.Column}`] = data.value
        // console.log("OBject" , object)
        let [projects, totalProjects] = await this.TRNPMSPROPOSALRepository.findAndCount({
            where: object
        })
        let pendingBudgetHeadGeneration: number = 0
        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((projects).map(async (element) => {
            let budget = await this.pendingBudgetHeadGeneration(element.TRAN_NO)
            pendingBudgetHeadGeneration = pendingBudgetHeadGeneration + budget
        }));
        let pendingEquipPurApprov: number = 0
        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((projects).map(async (element) => {
            let equip = await this.pendingEquipPurApprov(element.TRAN_NO)
            pendingEquipPurApprov = pendingEquipPurApprov + equip
        }));
        let pendingTravelPermission: number = 0
        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((projects).map(async (element) => {
            let travel = await this.pendingTravelPermission(element.TRAN_NO)
            pendingTravelPermission = pendingTravelPermission + travel
        }));
        let pendingFellowSaralry: number = 0
        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((projects).map(async (element) => {
            let salary = await this.pendingFellowSaralry(element.TRAN_NO)
            pendingFellowSaralry = pendingFellowSaralry + salary
        }));

        let obj = {
            totalProject: totalProjects,
            pendingBudgetHeadGeneration: pendingBudgetHeadGeneration,
            pendingEquipPurApprov: pendingEquipPurApprov,
            pendingTravelPermission: pendingTravelPermission,
            pendingFellowSaralry: pendingFellowSaralry
        }
        return obj
    }

    //pending budget head generation
    async pendingBudgetHeadGeneration(data) {
        let object = {}
        object['TRAN_NO'] = data
        object['STATUS_CODE'] = 0
        let [projects, recordsTotal] = await this.TRNPMSPROPOSALPSANCTIONBUDGETRepository.findAndCount({
            where: object
        })
        return recordsTotal
    }

    //pending equipment purchase approval
    async pendingEquipPurApprov(data) {
        let object = {}
        object['TRAN_NO'] = data
        object['STATUS_CODE'] = 0
        let [projects, recordsTotal] = await this.REQUESTITEMPURCHASEPERMISSIONRepository.findAndCount({
            where: object
        })
        return recordsTotal
    }

    //pending fellowship salary
    async pendingFellowSaralry(data) {
        let object = {}
        object['TRAN_NO'] = data
        object['IS_APPROVED_PROJECT'] = 0
        let [projects, recordsTotal] = await this.FELLOWPAYMENTRepository.findAndCount({
            where: object
        })
        return recordsTotal
    }


    //project dept
    async projectDept(data) {
        let object = {}
        object[`${data.Column}`] = data.value
        let [projects, totalProjects] = await this.TRNPMSPROPOSALRepository.findAndCount({
            where: object
        })

        let cancelProject: number = 0
        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((projects).map(async (element) => {
            let projectCancel = await this.cancelProject(element.TRAN_NO)
            cancelProject = cancelProject + projectCancel
        }));

        let pendingProjectsApproval = await this.pendingProjectsApproval(data)

        let pendingTravelPermission: number = 0
        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((projects).map(async (element) => {
            let travel = await this.pendingTravelPermission(element.TRAN_NO)
            pendingTravelPermission = pendingTravelPermission + travel
        }));

        let pendingEquipPurchase: number = 0
        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((projects).map(async (element) => {
            let equip = await this.pendingEquipPurchase(element.TRAN_NO)
            pendingEquipPurchase = pendingEquipPurchase + equip
        }));

        let pendingFellowRequest: number = 0
        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((projects).map(async (element) => {
            let fellow = await this.pendingFellowRequest(element.TRAN_NO)
            pendingFellowRequest = pendingFellowRequest + fellow
        }));

        let pendingEquipPurchaseApproval: number = 0
        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((projects).map(async (element) => {
            let equip = await this.pendingEquipPurchaseApproval(element.TRAN_NO)
            pendingEquipPurchaseApproval = pendingEquipPurchaseApproval + equip
        }));

        let pendingFellowSaralry: number = 0
        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((projects).map(async (element) => {
            let salary = await this.pendingFellowSaralry(element.TRAN_NO)
            pendingFellowSaralry = pendingFellowSaralry + salary
        }));
        let pendingBudgetHeadGeneration: number = 0
        // NEW: was .forEach(async ...) -> never awaited (response/counts were produced before the work finished)
        await Promise.all((projects).map(async (element) => {
            let budget = await this.pendingBudgetHeadGeneration(element.TRAN_NO)
            pendingBudgetHeadGeneration = pendingBudgetHeadGeneration + budget
        }));

        let obj = {
            totalProject: totalProjects,
            cancelProject: cancelProject,
            pendingProjectsApproval: pendingProjectsApproval,
            pendingTravelPermission: pendingTravelPermission,
            pendingEquipPurchase: pendingEquipPurchase,
            pendingFellowRequest: pendingFellowRequest,
            pendingEquipPurchaseApproval: pendingEquipPurchaseApproval,
            pendingFellowSaralry: pendingFellowSaralry,
            pendingBudgetHeadGeneration: pendingBudgetHeadGeneration
        }
        return obj
    }

    //pending fellowship salary
    async cancelProject(data) {
        let object = {}
        object['TRAN_NO'] = data
        object['STATUS_CODE'] = 2
        let [projects, recordsTotal] = await this.TRNPMSPROPOSALRepository.findAndCount({
            where: object
        })
        return recordsTotal
    }



    // NEW (performance): the three status tables below used to load EVERY agency/department/scheme together with ALL its
    // proposals (and their relations) just to count rows in JavaScript. Same numbers now come from one GROUP BY query.
    // If the new query ever fails the old implementation (kept as *Old) is used, so the dashboard never breaks.
    private countCompletionStatuses(proposals: any[]) {
        let Complete = 0;
        let Inprocess = 0;
        let Stopped = 0;
        (proposals || []).forEach(ele => {
            if (ele.FUNDING_AGENCY_STATUS == 1) {
                const isDone = ele.PROJECT_COMPLETION_STATUS == 1 || (Array.isArray(ele.finalReportTran) && ele.finalReportTran.length > 0);
                if (isDone) {
                    Complete += 1;
                } else if (ele.PROJECT_COMPLETION_STATUS == 2) {
                    Stopped += 1;
                } else {
                    Inprocess += 1;
                }
            }
        });
        return { Complete, Inprocess, Stopped };
    }

    private async statusCounts(repo: any) {
        const rows = await repo.createQueryBuilder('e')
            .leftJoin('e.proposal', 'p')
            .select('e.NAME', 'NAME')
            .addSelect('COUNT(CASE WHEN p.FUNDING_AGENCY_STATUS = 1 AND (p.PROJECT_COMPLETION_STATUS = 1 OR EXISTS (SELECT 1 FROM progressreportfinal prf WHERE prf."TRAN_NO" = p."TRAN_NO")) THEN 1 END)', 'Complete')
            .addSelect('COUNT(CASE WHEN p.FUNDING_AGENCY_STATUS = 1 AND (p.PROJECT_COMPLETION_STATUS IS NULL OR p.PROJECT_COMPLETION_STATUS = 0) AND NOT EXISTS (SELECT 1 FROM progressreportfinal prf WHERE prf."TRAN_NO" = p."TRAN_NO") THEN 1 END)', 'Inprocess')
            .addSelect('COUNT(CASE WHEN p.FUNDING_AGENCY_STATUS = 1 AND p.PROJECT_COMPLETION_STATUS = 2 THEN 1 END)', 'Stopped')
            .groupBy('e.CODE').addGroupBy('e.NAME')
            .orderBy('e.CODE', 'DESC')
            .getRawMany();
        return rows.map(r => ({ NAME: r.NAME, Complete: Number(r.Complete), Inprocess: Number(r.Inprocess), Stopped: Number(r.Stopped) }));
    }

    async loadFunding() {
        try { return await this.statusCounts(this.MSTFUNDINGAGENCYRepository); }
        catch (e) { console.error('[dashboard] loadFunding fast path failed, using old query:', e); return this.loadFundingOld(); }
    }
    async load1() {
        try { return await this.statusCounts(this.MSTCOMMDEPARTMENTYRepository); }
        catch (e) { console.error('[dashboard] load1 fast path failed, using old query:', e); return this.load1Old(); }
    }
    async load2() {
        try { return await this.statusCounts(this.MSTSCHEMERepository); }
        catch (e) { console.error('[dashboard] load2 fast path failed, using old query:', e); return this.load2Old(); }
    }

    async loadFundingOld() {
        let response = []
        let data = await this.MSTFUNDINGAGENCYRepository.find({
            select: ['NAME'],
            relations: ['proposal', 'proposal.funAjency', 'proposal.finalReportTran'],
            order: { CODE: 'DESC' }
        });
        data.forEach(element => {
            const counts = this.countCompletionStatuses(element.proposal);
            response.push({ NAME: element.NAME, ...counts });
        });

        return response
    }
    async loadFunding1(data1) {
        let array = data1.toString().split(",");
        array.map(x => parseInt(x));
        var fromDat
        var toDate
        var year = array[2]

        if (data1[2] != null) {
            var date = year.split(/\-/);
            fromDat = '01/04/' + date[0]
            toDate = '31/03/' + date[1]

        } else {
            fromDat = array[0]
            toDate = array[1]
        }
        let data = await this.MSTFUNDINGAGENCYRepository.find({
            relations: ['proposal', 'proposal.funAjency', 'proposal.finalReportTran'],
            where: { fromDat, toDate } as any,
            order: { CODE: 'DESC' },

        });
        data.forEach(element => {
            const counts = this.countCompletionStatuses(element.proposal);
            element['Complete'] = counts.Complete;
            element['Inprocess'] = counts.Inprocess;
            element['Stopped'] = counts.Stopped;
        });

        return data
    }

    async load1Old() {
        let response = []
        let data = await this.MSTCOMMDEPARTMENTYRepository.find({
            relations: ['proposal', 'proposal.finalReportTran'],
            order: { CODE: 'DESC' }
        });
        data.forEach(element => {
            const counts = this.countCompletionStatuses(element.proposal);
            response.push({ NAME: element.NAME, ...counts });
        });
        return response
    }

    async load2Old() {
        let response = []
        let data = await this.MSTSCHEMERepository.find({
            relations: ['proposal', 'proposal.department', 'proposal.finalReportTran'],
            order: { CODE: 'DESC' }
        });
        data.forEach(element => {
            const counts = this.countCompletionStatuses(element.proposal);
            response.push({ NAME: element.NAME, ...counts });
        });
        return response
    }

    async load3() {
        let response = []
        var object = {}
        object['EmpRoleID'] = 4
        let data = await this.MSTEMPROLEDEFINERepository.find({
            relations: ['employeeid', 'employeeid.emp', 'employeeid.emp.finalReportTran'],
            where: object,
            order: { id: 'DESC' }
        });
        data.forEach(element => {
            const counts = this.countCompletionStatuses(element.employeeid['emp']);
            response.push({ NAME: element.employeeid['NAME'], ...counts });
        });
        return response
    }

    async loadDepartmentGrant() {
        let response = []
        let data = await this.MSTCOMMDEPARTMENTYRepository.find({
            relations: ['departmentcode', 'proposal', 'proposal.paymentTran'],
            order: { CODE: 'DESC' }
        });

        data.forEach(element => {
            let element1 = {}
            let Totalcount = 0
            let Receivedcount = 0
            let Pendingcount = 0
            element.departmentcode.forEach(ele => {
                Totalcount = Totalcount + Number(ele.SANCTION_YEAR_AMOUNT)
            })
            element.proposal.forEach(ele => {
                ele.paymentTran.forEach(element1 => {
                    Receivedcount = Receivedcount + Number(element1.DEPOSIT_AMOUNT)
                });
            })
            Pendingcount = Totalcount - Receivedcount
            var number = Pendingcount;
            var number1 = Totalcount;
            var number2 = Receivedcount;
            let pending = number.toLocaleString('en-IN');
            let total = number1.toLocaleString('en-IN');
            let received = number2.toLocaleString('en-IN');
            element1['NAME'] = element.NAME
            element1['Totalcount'] = (total) + '.00'
            element1['Receivedcount'] = (received) + '.00'
            element1['Pendingcount'] = (pending) + '.00'

            response.push(element1)
        });
        return response
    }

    async loadSchemeGrant() {
        let response = []
        let data = await this.MSTSCHEMERepository.find({
            relations: ['schemecode', 'proposal', 'proposal.paymentTran'],
            order: { CODE: 'DESC' }
        });

        data.forEach(element => {
            let element1 = {}
            let Totalcount = 0
            let Receivedcount = 0
            let Pendingcount = 0
            element.schemecode.forEach(ele => {
                Totalcount = Totalcount + Number(ele.SANCTION_YEAR_AMOUNT)
            })
            element.proposal.forEach(ele => {
                ele.paymentTran.forEach(element1 => {
                    Receivedcount = Receivedcount + Number(element1.DEPOSIT_AMOUNT)
                });
            })
            Pendingcount = Totalcount - Receivedcount
            var number = Pendingcount;
            var number1 = Totalcount;
            var number2 = Receivedcount;
            let pending = number.toLocaleString('en-IN');
            let total = number1.toLocaleString('en-IN');
            let received = number2.toLocaleString('en-IN');
            element1['NAME'] = element.NAME
            element1['Totalcount'] = (total) + '.00'
            element1['Receivedcount'] = (received) + '.00'
            element1['Pendingcount'] = (pending) + '.00'

            response.push(element1)
        });
        return response
    }

    async loadPIGrant() {
        var object = {}
        let response = []
        object['EmpRoleID'] = 4
        let data = await this.MSTEMPROLEDEFINERepository.createQueryBuilder('employee')
            .leftJoinAndSelect('employee.employeeid', 'employeeid')
            .leftJoinAndSelect('employeeid.emp', 'emp')
            .leftJoinAndSelect('emp.sancamount', 'sancamount')
            .leftJoinAndSelect('emp.paymentTran', 'paymentTran')
            .where(object)
            .orderBy('employee.id', 'DESC')
            .getMany()

        data.forEach(element => {
            let element1 = {}
            let Totalcount = 0
            let Receivedcount = 0
            let Pendingcount = 0
            element.employeeid['emp'].forEach(ele => {
                ele.sancamount.forEach(value => {
                    Totalcount = Totalcount + Number(value.SANCTION_YEAR_AMOUNT)
                });
                ele.paymentTran.forEach(Values => {
                    Receivedcount = Receivedcount + Number(Values.DEPOSIT_AMOUNT)
                });
            })
            Pendingcount = Totalcount - Receivedcount
            var number = Pendingcount;
            var number1 = Totalcount;
            var number2 = Receivedcount;
            let pending = number.toLocaleString('en-IN');
            let total = number1.toLocaleString('en-IN');
            let received = number2.toLocaleString('en-IN');
            element1['NAME'] = element.employeeid['NAME']
            element1['Totalcount'] = (total) + '.00'
            element1['Receivedcount'] = (received) + '.00'
            element1['Pendingcount'] = (pending) + '.00'

            response.push(element1)
        });
        return response
    }

    async loadFundingHead(options: PaginationOptionsInterface,): Promise<Pagination<MSTFUNDINGAGENCY[]>> {
        var object = {}
        for (var key in options.filterData) {
            if (key == 'CODE') {
                object[key] = options.filterData[key];
            } else {
                object[key] = ILike(`%${options.filterData[key]}%`)
            }
        }
        const [data, recordsTotal] = await this.MSTFUNDINGAGENCYRepository.findAndCount({
            relations: ['proposal', 'proposal.paymentTran'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { CODE: 'DESC' }
        });
        data.forEach(element => {
            let Comcount = 0
            let inprocount = 0
            let stopcount = 0
            element.proposal.forEach(ele => {
                if (ele['paymentTran'].length != 0) {
                    ele['paymentTran'].forEach(value => {
                        if (value.RECEIPT_ATTACHMENT != null) {
                            Comcount = Comcount + 1
                        }

                    });
                } else {
                    inprocount = inprocount + 1
                    // stopcount = stopcount + 1
                }
            });
            element['Complete'] = Comcount
            element['Inprocess'] = inprocount
            element['Stopped'] = stopcount
        });
        return new Pagination<MSTFUNDINGAGENCY[]>({
            data,
            recordsTotal,
        });
    }

    async loadProject(options: PaginationOptionsInterface,): Promise<Pagination4<TRNPMSPROPOSAL[]>> {
        var object = {}
        for (var key in options.filterData) {
            if (key == 'CODE') {
                object[key] = options.filterData[key];
            } else {
                object[key] = ILike(`%${options.filterData[key]}%`)
            }
        }
        const [data, recordsTotal] = await this.TRNPMSPROPOSALRepository.findAndCount({
            relations: ['department', 'scheme', 'funAjency', 'SanctionBudgetTran'],
            take: options.limit,
            skip: options.page,
            where: object,
            order: { TRAN_NO: 'DESC' }
        });
        let TotExpcount = 0
        data.forEach(element => {
            element.SanctionBudgetTran.forEach(ele => {
                TotExpcount = TotExpcount + Number(ele.ITEM_SANC_COST)
            });
            var number = TotExpcount;
            let Exp = number.toLocaleString('en-IN');
            element['Expenses'] = (Exp) + '.00'
        });

        return new Pagination4<TRNPMSPROPOSAL[]>({
            data,
            recordsTotal,
        });
    }

    async loadProject1() {
        let response = []
        let data = await this.TRNPMSPROPOSALRepository.find({
            relations: ['department', 'scheme', 'funAjency', 'proposedBudget', 'SanctionBudgetTran', 'SanctionBudgetTran.SanctionBudgetItem', 'SanctionBudgetTran.SanctionBudgetItemSubHead', 'estTravelTranNo', 'ItemPurTranNo'],
            order: { TRAN_NO: 'DESC' }
        });
        // OLD (bug): let TotExpcount = 0 was declared once OUTSIDE the loop, so every project's 'Expenses' was the running
        // total of all previous projects. NEW: reset for each project.
        data.forEach(element => {
            let TotExpcount = 0
            let res = []
            let element1 = {}
            element.estTravelTranNo.forEach(ele => {
                TotExpcount = TotExpcount + Number(ele.ACTUAL_EXPENDITURE)
            })

            element.ItemPurTranNo.forEach(ele => {
                TotExpcount = TotExpcount + Number(ele.ITEM_COST)
            })
            var number = TotExpcount;
            let Exp = number.toLocaleString('en-IN');

            element.proposedBudget.forEach(ele => {
                let ele1 = {}
                let TotHeadCount = 0
                element.estTravelTranNo.forEach(value => {
                    if (ele.ITEM_SUB_HEAD_CODE == value.ITEM_SUB_HEAD_CODE) {
                        TotHeadCount = TotHeadCount + Number(value.ACTUAL_EXPENDITURE)
                    }

                });
                element.ItemPurTranNo.forEach(value => {
                    if (ele.ITEM_SUB_HEAD_CODE == value.ITEM_SUB_HEAD_CODE) {
                        TotHeadCount = TotHeadCount + Number(value.ITEM_COST)
                    }
                })
                var number = TotHeadCount;
                let Exp = number.toLocaleString('en-IN');
                ele['TotHeadCount'] = (Exp) + '.00'
                ele1['ITEM_TYPE'] = ele['ITEM_TYPE']
                ele1['ITEM_HEAD_NAME'] = ele['ITEM_HEAD_NAME']
                ele1['ITEM_SUB_HEAD_NAME'] = ele['ITEM_SUB_HEAD_NAME']
                ele1['ITEM_COST'] = ele['ITEM_COST']
                ele1['TotHeadCount'] = ele['TotHeadCount']

                res.push(ele1)

            })
            element1['TRAN_NO'] = element.TRAN_NO;
            element1['EMP_CODE'] = element.EMP_CODE;
            element1['PROJECT_NAME'] = element.PROJECT_NAME;
            element1['NAME'] = element.SHORT_NAME;
            element1['EMP_NAME'] = element.SHORT_NAME;
            element1['SCHEME'] = element.scheme ? element.scheme['NAME'] : '';
            element1['AGENCY'] = element.funAjency ? element.funAjency['NAME'] : '';
            element1['DEPARTMENT'] = element.department ? element.department['NAME'] : '';
            element1['Expenses'] = (Exp) + '.00';
            element1['BUDGET'] = res;
            element1['TRAN_AMOUNT'] = element.TRAN_AMOUNT;
            element1['STATUS_CODE'] = element.STATUS_CODE;
            element1['PROJECT_START_DATE'] = element.PROJECT_START_DATE;
            element1['PROJECT_END_DATE'] = element.PROJECT_END_DATE;
            element1['SANCTION_DATE'] = element.SANCTION_DATE;
            element1['SYSADD_DATETIME'] = element.SYSADD_DATETIME;
            element1['SYS_DATE'] = element.SYS_DATE;
            element1['PROJECT_YEAR'] = element.PROJECT_YEAR;
            element1['proposedBudget'] = element.proposedBudget;
            element1['SanctionBudgetTran'] = element.SanctionBudgetTran;
            element1['SANCTIONAMOUNT'] = (element as any).SANCTIONAMOUNT || element.TRAN_AMOUNT || '';
            response.push(element1)

        });

        return response
    }

    async loadFundingGrant() {
        let response = []
        let data = await this.MSTFUNDINGAGENCYRepository.find({
            relations: ['agency', 'proposal', 'proposal.paymentTran'],
            order: { CODE: 'DESC' }
        });
        data.forEach(element => {
            let element1 = {}
            let Totalcount = 0
            let Receivedcount = 0
            let Pendingcount = 0
            element.agency.forEach(ele => {
                Totalcount = Totalcount + Number(ele.SANCTION_YEAR_AMOUNT)
            })
            element.proposal.forEach(ele => {
                ele.paymentTran.forEach(element1 => {
                    Receivedcount = Receivedcount + Number(element1.DEPOSIT_AMOUNT)
                });
            })
            Pendingcount = Totalcount - Receivedcount
            var number = Pendingcount;
            var number1 = Totalcount;
            var number2 = Receivedcount;
            let pending = number.toLocaleString('en-IN');
            let total = number1.toLocaleString('en-IN');
            let received = number2.toLocaleString('en-IN');
            element1['NAME'] = element.NAME
            element1['Totalcount'] = (total) + '.00'
            element1['Receivedcount'] = (received) + '.00'
            element1['Pendingcount'] = (pending) + '.00'

            response.push(element1)
        });
        return response
    }

    async loginApprovalReport() {
        const formatDate = (raw: any): string => {
            if (!raw) return '-';
            const str = String(raw).trim();
            if (/^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4}$/.test(str)) return str;
            const d = new Date(str);
            if (!isNaN(d.getTime())) {
                const dd = String(d.getDate()).padStart(2, '0');
                const mm = String(d.getMonth() + 1).padStart(2, '0');
                return `${dd}/${mm}/${d.getFullYear()}`;
            }
            return str;
        };

        const toAcademicYear = (raw: any, fallback = '2026-2027'): string => {
            if (!raw) return fallback;
            const str = String(raw).trim();
            if (/^\d{4}-\d{4}$/.test(str)) return str;
            const ddmmyyyy = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
            if (ddmmyyyy) {
                const month = parseInt(ddmmyyyy[2], 10);
                const year = parseInt(ddmmyyyy[3], 10);
                return month >= 4 ? `${year}-${year + 1}` : `${year - 1}-${year}`;
            }
            const d = new Date(str);
            if (!isNaN(d.getTime())) {
                const year = d.getFullYear();
                const month = d.getMonth() + 1;
                return month >= 4 ? `${year}-${year + 1}` : `${year - 1}-${year}`;
            }
            return fallback;
        };

        const [roleDefs, departments, proposals, channelRows] = await Promise.all([
            this.MSTEMPROLEDEFINERepository.find({ relations: ['employeeid', 'empRole'] }),
            this.MSTCOMMDEPARTMENTYRepository.find(),
            this.TRNPMSPROPOSALRepository.find({
                relations: ['department', 'scheme', 'funAjency', 'channel'],
                order: { TRAN_NO: 'DESC' }
            }),
            this.TRNPMSPROPOSALCHANNELRepository.find({
                relations: ['channel', 'channel.department', 'channel.scheme'],
                order: { CODE: 'DESC' }
            })
        ]);

        const deptMap = new Map<number, string>();
        departments.forEach(d => deptMap.set(Number(d.CODE), d.NAME));

        const APPROVAL_ROLES = new Set([6, 7, 9, 10, 11, 12, 13]);
        const entryMap = new Map<string, any>();

        roleDefs.forEach(def => {
            const roleId = Number(def.EmpRoleID || 0);
            if (!APPROVAL_ROLES.has(roleId)) return;
            const emp: any = (def as any).employeeid;
            const roleObj: any = (def as any).empRole;
            if (!emp || !emp.EMP_CODE) return;
            const empCode = Number(emp.EMP_CODE);
            const key = `${empCode}_${roleId}`;
            if (!entryMap.has(key)) {
                const deptCode = Number(emp.DPT_CODE || 0);
                entryMap.set(key, {
                    empCode,
                    username: emp.USERNAME || `emp_${empCode}`,
                    name: (emp.NAME || emp.USERNAME || '-').trim(),
                    roleId,
                    roleName: roleObj?.NAME || '-',
                    deptCode,
                    deptName: deptMap.get(deptCode) || '-',
                    pendingCount: 0,
                    actions: [] as any[]
                });
            }
        });

        const allEntries = () => Array.from(entryMap.values());

        // 1. HOD (roleId = 7) & Clerk/Table (roleId = 6) decisions from trnpmsproposal
        proposals.forEach((p: any) => {
            const deptName = p.department?.NAME || deptMap.get(Number(p.DEPT_CODE || 0)) || '-';
            const schemeName = p.scheme?.NAME || '-';
            const title = p.PROJECT_NAME || '-';
            const piName = p.SHORT_NAME || '-';
            const amount = Number(p.TRAN_AMOUNT || 0) || 0;

            const hodRawDate = p.DEPARTMENT_TABLE_ALLOCATION_DATE || p.HOD_APPROVAL_DATE || p.PROJECT_START_DATE || p.SYSADD_DATETIME;
            const hodYear = toAcademicYear(hodRawDate);
            const hodDateStr = formatDate(hodRawDate);
            const hodEntries = allEntries().filter(e => e.roleId === 7 && e.deptCode === Number(p.DEPT_CODE || 0));

            hodEntries.forEach(hod => {
                if (Number(p.HOD_APPROVAL) === 1) {
                    hod.actions.push({
                        code: `HOD_A_${p.TRAN_NO}`,
                        tranNo: p.TRAN_NO,
                        projectTitle: title,
                        piName,
                        deptName,
                        schemeName,
                        amount,
                        action: 'Approved',
                        actionStatusCode: 1,
                        remark: p.HOD_COMMENT || '-',
                        date: hodDateStr,
                        academicYear: hodYear
                    });
                } else if (Number(p.HOD_APPROVAL) === 2) {
                    hod.actions.push({
                        code: `HOD_R_${p.TRAN_NO}`,
                        tranNo: p.TRAN_NO,
                        projectTitle: title,
                        piName,
                        deptName,
                        schemeName,
                        amount,
                        action: 'Rejected',
                        actionStatusCode: 2,
                        remark: p.HOD_COMMENT || '-',
                        date: hodDateStr,
                        academicYear: hodYear
                    });
                } else if (Number(p.HOD_APPROVAL) === 0 && Number(p.STATUS_CODE) === 0) {
                    hod.pendingCount++;
                }
            });

            // Clerk / Table (roleId = 6)
            const tableEmpCode = Number(p.DEPARTMENT_ALLOCATED_TABLE || 0);
            if (tableEmpCode > 0) {
                const clerkEntries = allEntries().filter(e => e.roleId === 6 && e.empCode === tableEmpCode);
                const clerkRawDate = p.CHANNEL_APPROVAL_ALLOCATION_DATE || p.SYSCHNG_DATETIME || p.SYSADD_DATETIME;
                const clerkYear = toAcademicYear(clerkRawDate);
                const clerkDateStr = formatDate(clerkRawDate);

                clerkEntries.forEach(clerk => {
                    if (Number(p.CHANNEL_APPROVAL_ALLOCATION) === 1) {
                        clerk.actions.push({
                            code: `CLK_A_${p.TRAN_NO}`,
                            tranNo: p.TRAN_NO,
                            projectTitle: title,
                            piName,
                            deptName,
                            schemeName,
                            amount,
                            action: 'Approved',
                            actionStatusCode: 1,
                            remark: p.TABLE_COMMENT || '-',
                            date: clerkDateStr,
                            academicYear: clerkYear
                        });
                    } else if (Number(p.CHANNEL_APPROVAL_ALLOCATION) === 2 && Number(p.HOD_APPROVAL) === 1 && Number(p.STATUS_CODE) === 2) {
                        clerk.pendingCount++;
                    } else if (Number(p.CHANNEL_APPROVAL_ALLOCATION) === 2) {
                        clerk.actions.push({
                            code: `CLK_R_${p.TRAN_NO}`,
                            tranNo: p.TRAN_NO,
                            projectTitle: title,
                            piName,
                            deptName,
                            schemeName,
                            amount,
                            action: 'Rejected',
                            actionStatusCode: 2,
                            remark: p.TABLE_COMMENT || '-',
                            date: clerkDateStr,
                            academicYear: clerkYear
                        });
                    } else if (Number(p.HOD_APPROVAL) === 1 && Number(p.CHANNEL_APPROVAL_ALLOCATION) === 0 && Number(p.STATUS_CODE) === 0) {
                        clerk.pendingCount++;
                    }
                });
            }

            // Channel desk pending count (in-process STATUS_CODE = 0 OR higher-officer reject returned to previous channel officer)
            if (Number(p.CHANNEL_APPROVAL_ALLOCATION) === 1 && (Number(p.STATUS_CODE) === 0 || Number(p.STATUS_CODE) === 2)) {
                const chList = [...(p.channel || [])].sort((a: any, b: any) => Number(a.CODE || 0) - Number(b.CODE || 0));
                const last = chList[chList.length - 1];
                let pendingRoleId = 0;
                if (Number(p.STATUS_CODE) === 0) {
                    if (chList.length === 0 || (last && Number(last.Priority) === 9 && Number(last.STATUS_CODE) === 2)) {
                        pendingRoleId = 9;
                    } else if (last && Number(last.STATUS_CODE) === 1) {
                        pendingRoleId = Number(last.Priority) + 1;
                    }
                } else if (Number(p.STATUS_CODE) === 2 && last && Number(last.STATUS_CODE) === 2 && Number(last.Priority) >= 10) {
                    pendingRoleId = Number(last.Priority) - 1;
                }
                if (pendingRoleId >= 9 && pendingRoleId <= 13) {
                    allEntries().filter(e => e.roleId === pendingRoleId).forEach(e => { e.pendingCount++; });
                }
            }
        });

        // 2. Channel Officer (Priority 9..13) individual approve/reject audit rows
        channelRows.forEach((ch: any) => {
            const empCode = Number(ch.EMP_CODE || 0);
            const roleId = Number(ch.Priority || 0);
            if (!empCode) return;
            const key = `${empCode}_${roleId}`;
            let target = entryMap.get(key) || allEntries().find(e => e.empCode === empCode);
            if (!target) {
                target = {
                    empCode,
                    username: ch.USER_NAME || `emp_${empCode}`,
                    name: (ch.EMP_NAME || ch.USER_NAME || '-').trim(),
                    roleId,
                    roleName: ch.EMP_ROLE_NAME || '-',
                    deptCode: 0,
                    deptName: '-',
                    pendingCount: 0,
                    actions: [] as any[]
                };
                entryMap.set(key, target);
            }
            const prop: any = ch.channel || {};
            const actionStatusCode = Number(ch.STATUS_CODE || 0);
            if (actionStatusCode !== 1 && actionStatusCode !== 2) return;
            const rawDate = ch.DATE || ch.SYSADD_DATETIME;
            target.actions.push({
                code: ch.CODE,
                tranNo: ch.TRAN_NO,
                projectTitle: prop.PROJECT_NAME || '-',
                piName: prop.SHORT_NAME || '-',
                deptName: prop.department?.NAME || '-',
                schemeName: prop.scheme?.NAME || '-',
                amount: Number(prop.TRAN_AMOUNT || 0) || 0,
                action: actionStatusCode === 1 ? 'Approved' : 'Rejected',
                actionStatusCode,
                remark: ch.CHANN_COMMENT || '-',
                date: formatDate(rawDate),
                academicYear: toAcademicYear(rawDate)
            });
        });

        // Summarize counts and sort active logins first
        const rows = allEntries().map(entry => {
            const approvedSet = new Set<number>();
            const rejectedSet = new Set<number>();
            let approveActions = 0;
            let rejectActions = 0;
            entry.actions.forEach((a: any) => {
                if (a.actionStatusCode === 1) {
                    approveActions++;
                    approvedSet.add(Number(a.tranNo));
                } else if (a.actionStatusCode === 2) {
                    rejectActions++;
                    rejectedSet.add(Number(a.tranNo));
                }
            });
            return {
                ...entry,
                approvedProjects: approvedSet.size,
                rejectedProjects: rejectedSet.size,
                approveActions,
                rejectActions,
                totalActions: approveActions + rejectActions
            };
        });

        rows.sort((a, b) => (b.totalActions - a.totalActions) || (b.pendingCount - a.pendingCount) || (a.roleId - b.roleId) || a.username.localeCompare(b.username));
        return rows;
    }

}
