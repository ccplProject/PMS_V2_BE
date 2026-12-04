import { uniqueFileId } from '../../common/unique-file-id';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PROGRESSREPORTSIXMONTH } from '../../entity/PROGRESSREPORTSIXMONTH.entity';
import { PROGRESSREPORTYEARLY } from '../../entity/PROGRESSREPORTYEARLY.entity';
import { PROGRESSREPORTYEARLYATTACH } from '../../entity/PROGRESSREPORTYEARLYATTACH.entity';
import { PROGRESSREPORTMIDTERMATTACH } from '../../entity/PROGRESSREPORTMIDTERMATTACH.entity';
import { PROGRESSREPORTMIDTERM } from '../../entity/PROGRESSREPORTMIDTERM.entity';
import { PROGRESSREPORTFINALATTACH } from '../../entity/PROGRESSREPORTFINALATTACH.entity';
import { PROGRESSREPORTFINAL } from '../../entity/PROGRESSREPORTFINAL.entity';
import { TRNPMSPROPOSAL } from '../../entity/TRNPMSPROPOSAL.entity';
import { evaluateCompletionReadiness } from '../../utility/completion-readiness.util';
import * as fs from 'fs';
import { loadRelationsOneByOne } from 'src/utility/relation-loader';

@Injectable()
export class ProjectReportsService {
    constructor(
        @InjectRepository(PROGRESSREPORTSIXMONTH) private readonly sixMonthRepository: Repository<PROGRESSREPORTSIXMONTH>,
        @InjectRepository(PROGRESSREPORTYEARLY) private readonly yearlyRepository: Repository<PROGRESSREPORTYEARLY>,
        @InjectRepository(PROGRESSREPORTFINALATTACH) private readonly finalAttachRepository: Repository<PROGRESSREPORTFINALATTACH>,
        @InjectRepository(PROGRESSREPORTFINAL) private readonly finalRepository: Repository<PROGRESSREPORTFINAL>,
        @InjectRepository(PROGRESSREPORTMIDTERM) private readonly midTermRepository: Repository<PROGRESSREPORTMIDTERM>,
        @InjectRepository(PROGRESSREPORTMIDTERMATTACH) private readonly midTermAttachRepository: Repository<PROGRESSREPORTMIDTERMATTACH>,
        @InjectRepository(PROGRESSREPORTYEARLYATTACH) private readonly yearlyReportAttachRepository: Repository<PROGRESSREPORTYEARLYATTACH>,
        @InjectRepository(TRNPMSPROPOSAL) private readonly proposalRepository: Repository<TRNPMSPROPOSAL>,
    ) { }

    private readonly proposalRelations = [
        'tranType',
        'department',
        'scheme',
        'funAjency',
        'proposedBudget',
        'SanctionBudgetTran',
        'sancamount',
        'fundingAgency',
        'budgethead',
        'budgetTran',
        'paymentTran',
        'itemTran',
        'travelNameTran',
        'ItemPurTranNo',
        'estTravelTranNo',
        'sixMonthTran',
        'midTermTran',
        'yearReportTran',
        'yearReportAttachTran',
        'finalReportTran',
        'finalReportAttachTran',
        'finalReportAttachTran.finalReportAttachDoc',
    ];

    // NEW: the 22 relations used to be joined in ONE query (rows multiply -> "JavaScript heap out of memory" for busy projects).
    // They are now read one relation at a time; the objects have the same shape.
    private async findProposals(where: any): Promise<any[]> {
        const light = ['tranType', 'department', 'scheme', 'funAjency'];
        const data: any[] = await this.proposalRepository.find({ where, relations: light, order: { TRAN_NO: 'DESC' } });
        await loadRelationsOneByOne(this.proposalRepository, data, this.proposalRelations.filter(r => !light.includes(r)));
        return data;
    }

    private async findProposal(where: any): Promise<any> {
        const rows = await this.findProposals(where);
        return rows.length ? rows[0] : undefined;
    }

    private numVal(v: any): number {
        const n = Number(String(v ?? '0').replace(/,/g, ''));
        return isFinite(n) ? n : 0;
    }

    private resolveCurrentFinancialYear(): string {
        const sysDate = new Date();
        const year = sysDate.getFullYear();
        const month = sysDate.getMonth();
        const finYear = month > 2 ? year : year - 1;
        return `${finYear}-${finYear + 1}`;
    }

    private extractValidDocs(documents: any): Array<{ docCode: number; mimeType: string; ext: string; buffer: Buffer }> {
        if (!Array.isArray(documents)) return [];
        const parsed: Array<{ docCode: number; mimeType: string; ext: string; buffer: Buffer }> = [];
        for (const element of documents) {
            if (!element || typeof element !== 'object') continue;
            for (const [key, value] of Object.entries(element)) {
                if (!value) continue;
                const raw = value.toString();
                const matches = raw.match(/^data:([^;]+);base64,(.+)$/);
                if (!matches || matches.length !== 3) continue;
                const mimeType = matches[1];
                const rawExt = (mimeType.split('/')[1] || 'pdf').split('+')[0].replace(/[^a-zA-Z0-9]/g, '');
                const ext = rawExt || 'pdf';
                parsed.push({
                    docCode: Number(key) || 16,
                    mimeType,
                    ext,
                    buffer: Buffer.from(matches[2], 'base64'),
                });
            }
        }
        return parsed;
    }

    private async saveReportAttachments<T>(
        tranNo: number,
        reportCode: number,
        suffix: string,
        documents: any,
        repo: Repository<T>,
        userName: string,
        createEntity: (docCode: number, filePath: string) => T,
    ): Promise<T[]> {
        const validDocs = this.extractValidDocs(documents);
        if (validDocs.length === 0) return [];

        const folder = `upload/${tranNo}`;
        if (!fs.existsSync(folder)) {
            fs.mkdirSync(folder, { recursive: true });
        }

        const saved: T[] = [];
        let srno = 0;
        for (const item of validDocs) {
            srno += 1;
            const filePath = `${folder}/${tranNo}_${reportCode}_${srno}_${uniqueFileId()}_${suffix}.${item.ext}`;
            await fs.promises.writeFile(filePath, item.buffer);
            const entity = createEntity(item.docCode, filePath);
            (entity as any)['USER_NAME'] = userName;
            await repo.insert(entity as any);
            saved.push(entity);
        }
        return saved;
    }

    /**
     * Evaluates whether a project has completed all required stages up through its final (2nd) year
     * so that the Final Project Completion Report can be created.
     */
    private evaluateCompletionReadiness(proposal: any) {
        return evaluateCompletionReadiness(proposal);
    }

    async getProjectCompletionStatus(tranNo: number) {
        const proposal = await this.findProposal({ TRAN_NO: Number(tranNo) });
        if (!proposal) {
            throw new NotFoundException(`Project ${tranNo} not found`);
        }

        const evalResult = this.evaluateCompletionReadiness(proposal);
        const deptObj: any = Array.isArray(proposal.department) ? proposal.department[0] : proposal.department;
        const schemeObj: any = Array.isArray(proposal.scheme) ? proposal.scheme[0] : proposal.scheme;
        const agencyObj: any = Array.isArray(proposal.funAjency) ? proposal.funAjency[0] : proposal.funAjency;

        const finalReports = await this.finalRepository.find({
            where: { TRAN_NO: Number(tranNo) },
            relations: ['finalReportCode', 'finalReportCode.finalReportAttachDoc'],
            order: { CODE: 'DESC' },
        });

        return {
            proposal: {
                TRAN_NO: proposal.TRAN_NO,
                EMP_CODE: proposal.EMP_CODE,
                SHORT_NAME: proposal.SHORT_NAME,
                PROJECT_NAME: proposal.PROJECT_NAME,
                PROJECT_PERIOD: proposal.PROJECT_PERIOD,
                PROJECT_YEAR: proposal.PROJECT_YEAR,
                TRAN_AMOUNT: proposal.TRAN_AMOUNT,
                SANCTION_DATE: proposal.SANCTION_DATE,
                PROJECT_START_DATE: proposal.PROJECT_START_DATE,
                PROJECT_END_DATE: proposal.PROJECT_END_DATE,
                DEPT_CODE: proposal.DEPT_CODE,
                SCHEME_CODE: proposal.SCHEME_CODE,
                AGENCY_CODE: proposal.AGENCY_CODE,
                DEPARTMENT: deptObj?.NAME || '-',
                SCHEME: schemeObj?.NAME || '-',
                AGENCY: agencyObj?.NAME || '-',
                STATUS_CODE: proposal.STATUS_CODE,
                FUNDING_AGENCY_STATUS: proposal.FUNDING_AGENCY_STATUS,
                PROJECT_COMPLETION_STATUS: proposal.PROJECT_COMPLETION_STATUS,
            },
            readiness: evalResult,
            payments: proposal.paymentTran || [],
            yearlyReports: proposal.yearReportTran || [],
            finalReports,
        };
    }

    async getFinalReportByTran(tranNo: number) {
        return this.getProjectCompletionStatus(tranNo);
    }

    async getCompletionReportList(filters: { empCode?: number; deptCode?: number; roleCode?: number } = {}) {
        const where: any = { STATUS_CODE: 1 };
        const role = Number(filters?.roleCode || 0);
        if (role === 4 && filters?.empCode) {
            where.EMP_CODE = Number(filters.empCode);
        } else if (role === 7 && filters?.deptCode) {
            where.DEPT_CODE = Number(filters.deptCode);
        }

        const proposals = await this.findProposals(where);

        return proposals.map((p: any) => {
            const readiness = this.evaluateCompletionReadiness(p);
            const deptObj: any = Array.isArray(p.department) ? p.department[0] : p.department;
            const schemeObj: any = Array.isArray(p.scheme) ? p.scheme[0] : p.scheme;
            const agencyObj: any = Array.isArray(p.funAjency) ? p.funAjency[0] : p.funAjency;

            let completionState: 'COMPLETED' | 'READY' | 'PENDING_SECOND_YEAR' = 'PENDING_SECOND_YEAR';
            if (readiness.alreadyCompleted) {
                completionState = 'COMPLETED';
            } else if (readiness.isEligibleForFinalReport) {
                completionState = 'READY';
            }

            return {
                TRAN_NO: p.TRAN_NO,
                EMP_CODE: p.EMP_CODE,
                SHORT_NAME: p.SHORT_NAME,
                PROJECT_NAME: p.PROJECT_NAME,
                PROJECT_PERIOD: p.PROJECT_PERIOD,
                PROJECT_YEAR: p.PROJECT_YEAR,
                TRAN_AMOUNT: p.TRAN_AMOUNT,
                SANCTION_DATE: p.SANCTION_DATE,
                PROJECT_START_DATE: p.PROJECT_START_DATE,
                PROJECT_END_DATE: p.PROJECT_END_DATE,
                PROJECT_COMPLETION_STATUS: p.PROJECT_COMPLETION_STATUS,
                department: deptObj ? { CODE: deptObj.CODE, NAME: deptObj.NAME } : { NAME: '-' },
                scheme: schemeObj ? { CODE: schemeObj.CODE, NAME: schemeObj.NAME } : { NAME: '-' },
                funAjency: agencyObj ? { CODE: agencyObj.CODE, NAME: agencyObj.NAME } : { NAME: '-' },
                completionState,
                readiness,
            };
        });
    }

    // six month report
    async insertSixMonthReport(data) {
        const report = new PROGRESSREPORTSIXMONTH();
        report['TRAN_NO'] = data.TRAN_NO;
        report['FUNDING_AGENCY_STATUS'] = 0;
        report['STATUS_CODE'] = 0;
        report['USER_NAME'] = data.USER;
        const result = await this.sixMonthRepository.save(report);

        if (result) {
            const validDocs = this.extractValidDocs(data.File);
            if (validDocs.length > 0) {
                const folder = `upload/${result.TRAN_NO}`;
                if (!fs.existsSync(folder)) {
                    fs.mkdirSync(folder, { recursive: true });
                }
                for (const item of validDocs) {
                    const filePath = `${folder}/${result.TRAN_NO}_${result.CODE}_${uniqueFileId()}_SixMonthreport.${item.ext}`;
                    await fs.promises.writeFile(filePath, item.buffer);
                    await this.sixMonthRepository.update(result.CODE, { PROGRESS_REPORT_PATH: filePath });
                }
            }
        }
        return result;
    }

    // yearly progress reports
    async insertYearlyReport(data) {
        const tranNo = Number(data.TRAN_NO);
        const projectYear = data.PROJECT_YEAR ? Number(data.PROJECT_YEAR) : 1;
        const report = new PROGRESSREPORTYEARLY();
        report['TRAN_NO'] = tranNo;
        report['FINANCIAL_YEAR'] = data.FINANCIAL_YEAR || this.resolveCurrentFinancialYear();
        report['PROJECT_YEAR'] = projectYear;
        report['FUNDING_AGENCY_STATUS'] = 0;
        report['STATUS_CODE'] = 0;
        report['USER_NAME'] = data.USER;
        const result = await this.yearlyRepository.save(report);

        const attachments = await this.saveReportAttachments(
            tranNo,
            result.CODE,
            'YearlyReport',
            data.Document,
            this.yearlyReportAttachRepository,
            data.USER,
            (docCode, filePath) => {
                const doc = new PROGRESSREPORTYEARLYATTACH();
                doc['TRAN_NO'] = tranNo;
                doc['ID'] = result.CODE;
                doc['DOC_CODE'] = docCode;
                doc['ATTACH_PATH'] = filePath;
                doc['STATUS_CODE'] = 0;
                return doc;
            },
        );

        // OLD (disabled): advanced PROJECT_YEAR when a 2nd-year yearly report was filed. The project year now changes only when the PI
        // closes year 1 (project-year module), because that step also carries the unspent amounts forward and freezes year 1.
        // Advance proposal PROJECT_YEAR if a 2nd-year yearly progress report was filed
        // if (projectYear >= 2) {
        //     const existingProp = await this.proposalRepository.findOne({ where: { TRAN_NO: tranNo } });
        //     if (existingProp && Number(existingProp.PROJECT_YEAR || 1) < projectYear) {
        //         await this.proposalRepository.update(tranNo, { PROJECT_YEAR: projectYear });
        //     }
        // }

        return { success: true, report: result, attachments };
    }

    // mid term progress reports
    async insertMidTermReport(data) {
        const tranNo = Number(data.TRAN_NO);
        const report = new PROGRESSREPORTMIDTERM();
        report['TRAN_NO'] = tranNo;
        report['FINANCIAL_YEAR'] = data.FINANCIAL_YEAR || this.resolveCurrentFinancialYear();
        report['FUNDING_AGENCY_STATUS'] = 0;
        report['STATUS_CODE'] = 0;
        report['USER_NAME'] = data.USER;
        const result = await this.midTermRepository.save(report);

        const attachments = await this.saveReportAttachments(
            tranNo,
            result.CODE,
            'MidTermReport',
            data.Document,
            this.midTermAttachRepository,
            data.USER,
            (docCode, filePath) => {
                const doc = new PROGRESSREPORTMIDTERMATTACH();
                doc['TRAN_NO'] = tranNo;
                doc['ID'] = result.CODE;
                doc['DOC_CODE'] = docCode;
                doc['ATTACH_PATH'] = filePath;
                doc['STATUS_CODE'] = 0;
                return doc;
            },
        );

        return { success: true, report: result, attachments };
    }

    // project completion final reports
    async insertFinalReport(data) {
        const tranNo = Number(data?.TRAN_NO);
        if (!tranNo) {
            throw new BadRequestException('Project Transaction Number (TRAN_NO) is required.');
        }

        const proposal = await this.findProposal({ TRAN_NO: tranNo });
        if (!proposal) {
            throw new NotFoundException(`Project ${tranNo} not found.`);
        }

        const evalStatus = this.evaluateCompletionReadiness(proposal);
        if (!evalStatus.alreadyCompleted && !evalStatus.isEligibleForFinalReport) {
            throw new BadRequestException(
                `अंतिम ${evalStatus.expectedYears >= 2 ? '२ऱ्या वर्षापर्यंतचे' : 'सर्व'} टप्पे पूर्ण नसल्यामुळे प्रकल्प समाप्ती अहवाल (Project Completion Report) तयार करता येत नाही. अपूर्ण टप्पे: ${evalStatus.missingSteps.join('; ')}`,
            );
        }

        const validDocs = this.extractValidDocs(data.Document);
        const existingAttachments = proposal.finalReportAttachTran || [];
        if (validDocs.length === 0 && existingAttachments.length === 0) {
            throw new BadRequestException(
                'कृपया प्रकल्प समाप्ती अहवालासाठी किमान एक अंतिम कागदपत्र (Final Completion Report / Final UC / Audited Statement PDF) अपलोड करा.',
            );
        }

        const report = new PROGRESSREPORTFINAL();
        report['TRAN_NO'] = tranNo;
        report['FINANCIAL_YEAR'] = data.FINANCIAL_YEAR || this.resolveCurrentFinancialYear();
        report['PROJECT_YEAR'] = data.PROJECT_YEAR ? Number(data.PROJECT_YEAR) : evalStatus.expectedYears;
        report['COMPLETION_DATE'] = data.COMPLETION_DATE || new Date().toISOString().substring(0, 10);
        report['SANCTIONED_AMOUNT'] = data.SANCTIONED_AMOUNT ?? String(evalStatus.totalSanctioned);
        report['RECEIVED_AMOUNT'] = data.RECEIVED_AMOUNT ?? String(evalStatus.totalReceived);
        report['EXPENDITURE_AMOUNT'] = data.EXPENDITURE_AMOUNT ?? String(evalStatus.totalExpenditure);
        report['UNSPENT_BALANCE'] = data.UNSPENT_BALANCE ?? String(evalStatus.unspentBalance);
        report['ACHIEVEMENT_SUMMARY'] = data.ACHIEVEMENT_SUMMARY || null;
        report['REMARKS'] = data.REMARKS || null;
        report['FUNDING_AGENCY_STATUS'] = 1;
        report['STATUS_CODE'] = 1;
        report['USER_NAME'] = data.USER;
        const result = await this.finalRepository.save(report);

        const attachments = await this.saveReportAttachments(
            tranNo,
            result.CODE,
            'FinalReport',
            data.Document,
            this.finalAttachRepository,
            data.USER,
            (docCode, filePath) => {
                const doc = new PROGRESSREPORTFINALATTACH();
                doc['TRAN_NO'] = tranNo;
                doc['ID'] = result.CODE;
                doc['DOC_CODE'] = docCode;
                doc['ATTACH_PATH'] = filePath;
                doc['STATUS_CODE'] = 1;
                return doc;
            },
        );

        // Mark the project as completed up to its final year
        await this.proposalRepository.update(tranNo, {
            PROJECT_COMPLETION_STATUS: 1,
            PROJECT_YEAR: evalStatus.expectedYears,
        });

        const updatedStatus = await this.getProjectCompletionStatus(tranNo);
        return { success: true, report: result, attachments, completionStatus: updatedStatus };
    }
}
