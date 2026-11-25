import { Index, Column, CreateDateColumn, Entity, Generated, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { ASACTUALITEMPURCHASE } from "./ASACTUALITEMPURCHASE.entity";
import { ASACTUALTRAVELESTIMATE } from "./ASACTUALTRAVELESTIMATE.entity";
import { ASACTUALTRAVELESTIMATEATTACH } from "./ASACTUALTRAVELESTIMATEATTACH.entity";
import { FELLOWPAYMENT } from "./FELLOWPAYMENT.entity";
import { FELLOWPAYMENTALLOWANCE } from "./FELLOWPAYMENTALLOWANCE.entity";
import { FELLOWPAYMENTI } from "./FELLOWPAYMENTI.entity";
import { FELLOWPAYMENTLEAVE } from "./FELLOWPAYMENTLEAVE.entity";
import { FELLOWRESIGNATION } from "./FELLOWRESIGNATION.entity";
import { MSTCOMMDEPARTMENT } from "./MSTCOMMDEPARTMENT.entity";
import { MSTCOMMEMPLOYEE } from "./MSTCOMMEMPLOYEE.entity";
import { MSTFELLOW } from "./MSTFELLOW.entity";
import { MSTFELLOWI } from "./MSTFELLOWI.entity";
import { MSTFUNDINGAGENCY } from "./MSTFUNDINGAGENCY.entity";
import { MSTSCHEME } from "./MSTSCHEME.entity";
// import { MSTTRANSUBTYPE } from "./MSTTRANSUBTYPE.entity";
import { MSTTRANTYPE } from "./MSTTRANTYPE.entity";
import { TRAVELPLANAME } from "./NAMETRAVELPLAN.entity";
import { PROGRESSREPORTFINAL } from "./PROGRESSREPORTFINAL.entity";
import { PROGRESSREPORTFINALATTACH } from "./PROGRESSREPORTFINALATTACH.entity";
import { PROGRESSREPORTMIDTERM } from "./PROGRESSREPORTMIDTERM.entity";
import { PROGRESSREPORTMIDTERMATTACH } from "./PROGRESSREPORTMIDTERMATTACH.entity";
import { PROGRESSREPORTSIXMONTH } from "./PROGRESSREPORTSIXMONTH.entity";
import { PROGRESSREPORTYEARLY } from "./PROGRESSREPORTYEARLY.entity";
import { PROGRESSREPORTYEARLYATTACH } from "./PROGRESSREPORTYEARLYATTACH.entity";
import { PROJECTPAYMENT } from "./PROJECTPAYMENT.entity";
import { REQUESTITEMPURCHASEPERMISSION } from "./REQUESTITEMPURCHASEPERMISSION.entity";
import { REQUESTTRAVELPERMISSION } from "./REQUESTTRAVELPERMISSION.entity";
import { REQUESTTRAVELPERMISSIONATTACH } from "./REQUESTTRAVELPERMISSIONATTACH.entity";
import { SANCTIONAMOUNT } from "./SANCTIONAMOUNT.entity";
import { TRNBUDGETPERMISSIONCHANNEL } from "./TRNBUDGETPERMISSIONCHANNEL.entity";
import { TRNFELLOWPERMISSIONCHANNEL } from "./TRNFELLOWPERMISSIONCHANNEL.entity";
import { TRNITEMPURCHASEPERMISSIONCHANNEL } from "./TRNITEMPURCHASEPERMISSIONCHANNEL.entity";
import { TRNPMSBUDGETTABLEATTACH } from "./TRNPMSBUDGETTABLEATTACH.entity";
import { TRNPMSPROPOSALATTACH } from "./TRNPMSPROPOSALATTACH.entity";
import { TRNPMSPROPOSALBUDGETHEAD } from "./TRNPMSPROPOSALBUDGETHEAD.entity";
import { TRNPMSPROPOSALBUDGETHEADI } from "./TRNPMSPROPOSALBUDGETHEADI.entity";
import { TRNPMSPROPOSALCHANNEL } from "./TRNPMSPROPOSALCHANNEL.entity";
import { CHECKCHANNELPRIORITY } from "./CHECKCHANNELPRIORITY.entity";
import { TRNPMSPROPOSALFUNDINGAGENCIES } from "./TRNPMSPROPOSALFUNDINGAGENCIES.entity";
import { TRNPMSPROPOSALFUNDINGAGENCIESATTACH } from "./TRNPMSPROPOSALFUNDINGAGENCIESATTACH.entity";
import { TRNPMSPROPOSALPROPOSEDBUDGET } from "./TRNPMSPROPOSALPROPOSEDBUDGET.entity";
import { TRNPMSPROPOSALPSANCTIONBUDGET } from "./TRNPMSPROPOSALPSANCTIONBUDGET.entity";
import { TRNPMSPROPOSALSANCTIONBUDGETCHANNEL } from "./TRNPMSPROPOSALSANCTIONBUDGETCHANNEL.entity";
import { TRNPMSPROPOSALTABLEATTACH } from "./TRNPMSPROPOSALTABLEATTACH.entity";
import { TRNPMSPROPOSALTABLETRAVELATTACH } from "./TRNPMSPROPOSALTABLETRAVELATTACH.entity";
import { TRNTRAVELPERMISSIONCHANNEL } from "./TRNTRAVELPERMISSIONCHANNEL.entity";

@Index("IDX_TRNPMSPROPOSAL_EMP_CODE", ["EMP_CODE"])
@Index("IDX_TRNPMSPROPOSAL_DEPT_CODE", ["DEPT_CODE"])
@Entity()
export class TRNPMSPROPOSAL {
    @PrimaryGeneratedColumn()
    TRAN_NO: number

    @Column()
    TRAN_TYPE: number
    @ManyToOne(() => MSTTRANTYPE, (tranType) => tranType.proposal, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_TYPE" })
    tranType: MSTTRANTYPE[];

    @Column({ name: 'PROJECT_YEAR', nullable: true })
    PROJECT_YEAR: number;

    // @Column()
    // TRAN_SUBTYPE: number
    // @ManyToOne(() => MSTTRANSUBTYPE, (tranSubType) => tranSubType.proposal, {
    //     cascade: true
    // })
    // @JoinColumn({ name: "TRAN_SUBTYPE" })
    // tranSubType: MSTTRANSUBTYPE[];

    @Column({ nullable: true })
    SHORT_NAME: string

    @Column({ nullable: true })
    TRAN_DATE: Date

    @Column({ nullable: true })
    TRANFORMAT_NO: string

    @Column()
    EMP_CODE: number
    @ManyToOne(() => MSTCOMMEMPLOYEE, (emp) => emp.emp, {
        cascade: true
    })
    @JoinColumn({ name: "EMP_CODE" })
    emp: MSTCOMMEMPLOYEE[];


    @Column()
    DEPT_CODE: number
    @ManyToOne(() => MSTCOMMDEPARTMENT, (department) => department.proposal, {
        cascade: true
    })
    @JoinColumn({ name: "DEPT_CODE" })
    department: MSTCOMMDEPARTMENT[];

    @Column()
    SCHEME_CODE: number
    @ManyToOne(() => MSTSCHEME, (scheme) => scheme.proposal, {
        cascade: true
    })
    @JoinColumn({ name: "SCHEME_CODE" })
    scheme: MSTSCHEME[];

    @Column({ nullable: true })
    PROJECT_NAME: string

    @Column()
    AGENCY_CODE: number
    @ManyToOne(() => MSTFUNDINGAGENCY, (funAjency) => funAjency.proposal, {
        cascade: true
    })
    @JoinColumn({ name: "AGENCY_CODE" })
    funAjency: MSTFUNDINGAGENCY[];

    @Column()
    PROJECT_PERIOD: number

    @Column({ nullable: true })
    PROJECT_SANDATE: Date

    @Column({ nullable: true })
    PROJECT_EXPDATE: Date

    @Column({ nullable: true })
    TRAN_AMOUNT: string

    @Column()
    BUDGET_SANCTION: number

    @Column({ nullable: true })
    BUDGET_SANCTION_DATE: Date

    @Column({ nullable: true })
    HOD_APPROVAL: number

    @Column({ nullable: true })
    HOD_APPROVAL_DATE: Date

    @Column({ nullable: true })
    HOD_COMMENT: string

    @Column({ nullable: true })
    CHANNEL_APPROVAL_ALLOCATION: number

    @Column({ nullable: true })
    CHANNEL_APPROVAL_ALLOCATION_DATE: Date

    @Column({ nullable: true })
    DEPT_COMMENT: string

    @Column({ nullable: true })
    TABLE_COMMENT: string

    @Column({ nullable: true })
    TABLE_NAME: string

    @Column()
    USER_CODE: number

    @Column()
    PROJECT_INCHARGE_ID: number

    @Column()
    PI_ALLOC_USER_CODE: number

    @Column({ nullable: true })
    PI_ALLOC_DATE: string

    @Column({ nullable: true })
    SANCTION_DATE: string

    @Column()
    FUNDING_AGENCY_STATUS: number

    @Column({ nullable: true })
    PROJECT_START_DATE: string

    @Column({ nullable: true })
    PROJECT_END_DATE: string

    @Column({ nullable: true })
    SANCTION_REMARK: string

    @CreateDateColumn({ nullable: true })
    SYSADD_DATETIME: Date

    @Column({ nullable: true })
    SYSADD_LOGIN: string

    @UpdateDateColumn({ nullable: true })
    SYSCHNG_DATETIME: Date

    @Column({ nullable: true })
    SYSCHNG_LOGIN: string

    @CreateDateColumn({ nullable: true })
    SYSAPR_DATETIME: Date

    @Column({ nullable: true })
    SYSAPR_LOGIN: string

    @Column({ nullable: true })
    SYSCHNG_REMARK: string

    @Column()
    STATUS_CODE: number

    @CreateDateColumn({ nullable: true })
    SYS_DATE: Date

    @Column({ nullable: true })
    USER_NAME: string

    @Column({ nullable: true })
    PROJECT_COMPLETION_STATUS: number

    @Column({ nullable: true })
    DEPARTMENT_TABLE_ALLOCATION_STATUS: number

    @Column({ nullable: true })
    DEPARTMENT_TABLE_ALLOCATION_DATE: Date

    @Column({ nullable: true })
    DEPARTMENT_ALLOCATED_TABLE: number

    @OneToMany(() => TRNPMSPROPOSALATTACH, proposalAttachment => proposalAttachment.proposal, {
        cascade: ["insert", "update"]
    })
    proposalAttachment: TRNPMSPROPOSALATTACH[];


    @OneToMany(() => TRNPMSPROPOSALPROPOSEDBUDGET, proposedBudget => proposedBudget.proposal, {
        cascade: ["insert", "update"]
    })
    proposedBudget: TRNPMSPROPOSALPROPOSEDBUDGET[];


    @OneToMany(() => TRNPMSPROPOSALFUNDINGAGENCIES, fundingAgency => fundingAgency.fundingAgency, {
        cascade: ["insert", "update"]
    })
    fundingAgency: TRNPMSPROPOSALFUNDINGAGENCIES[];

    @OneToMany(() => TRNPMSPROPOSALBUDGETHEADI, budgetTran => budgetTran.budgetTran, {
        cascade: ["insert", "update"]
    })
    budgetTran: TRNPMSPROPOSALBUDGETHEADI[];

    @OneToMany(() => TRNPMSPROPOSALPSANCTIONBUDGET, SanctionBudgetTran => SanctionBudgetTran.SanctionBudgetTran, {
        cascade: ["insert", "update"]
    })
    SanctionBudgetTran: TRNPMSPROPOSALPSANCTIONBUDGET[];

    @OneToMany(() => TRNPMSPROPOSALCHANNEL, channel => channel.channel, {
        cascade: ["insert", "update"]
    })
    channel: TRNPMSPROPOSALCHANNEL[];



    @OneToMany(() => ASACTUALTRAVELESTIMATE, estTravelTranNo => estTravelTranNo.estTravelTranNo, {
        cascade: ["insert", "update"]
    })
    estTravelTranNo: ASACTUALTRAVELESTIMATE[];

    @OneToMany(() => PROJECTPAYMENT, paymentTran => paymentTran.paymentTran, {
        cascade: ["insert", "update"]
    })
    paymentTran: PROJECTPAYMENT[];

    @OneToMany(() => REQUESTTRAVELPERMISSION, travelTran => travelTran.travelTran, {
        cascade: ["insert", "update"]
    })
    travelTran: REQUESTTRAVELPERMISSION[];

    @OneToMany(() => TRNTRAVELPERMISSIONCHANNEL, travelTranNo => travelTranNo.travelTranNo, {
        cascade: ["insert", "update"]
    })
    travelTranNo: TRNTRAVELPERMISSIONCHANNEL[];


    @OneToMany(() => REQUESTITEMPURCHASEPERMISSION, itemTran => itemTran.itemTran, {
        cascade: ["insert", "update"]
    })
    itemTran: REQUESTITEMPURCHASEPERMISSION[];

    @OneToMany(() => TRNITEMPURCHASEPERMISSIONCHANNEL, ItemTranNo => ItemTranNo.ItemTranNo, {
        cascade: ["insert", "update"]
    })
    ItemTranNo: TRNITEMPURCHASEPERMISSIONCHANNEL[];

    @OneToMany(() => TRNPMSPROPOSALFUNDINGAGENCIESATTACH, fundingAgencyAttach => fundingAgencyAttach.fundingAgencyAttach, {
        cascade: ["insert", "update"]
    })
    fundingAgencyAttach: TRNPMSPROPOSALFUNDINGAGENCIESATTACH[];

    @OneToMany(() => MSTFELLOW, fellowTran => fellowTran.fellowTran, {
        cascade: ["insert", "update"]
    })
    fellowTran: MSTFELLOW[];

    @OneToMany(() => FELLOWPAYMENT, fellowPayTran => fellowPayTran.fellowPayTran, {
        cascade: ["insert", "update"]
    })
    fellowPayTran: FELLOWPAYMENT[];

    @OneToMany(() => TRNFELLOWPERMISSIONCHANNEL, fellowTranNo => fellowTranNo.fellowTranNo, {
        cascade: ["insert", "update"]
    })
    fellowTranNo: TRNFELLOWPERMISSIONCHANNEL[];

    @OneToMany(() => FELLOWRESIGNATION, fellowResignTran => fellowResignTran.fellowResignTran, {
        cascade: ["insert", "update"]
    })
    fellowResignTran: FELLOWRESIGNATION[];

    @OneToMany(() => FELLOWPAYMENTI, fellowPayITran => fellowPayITran.fellowPayITran, {
        cascade: ["insert", "update"]
    })
    fellowPayITran: FELLOWPAYMENTI[];

    @OneToMany(() => FELLOWPAYMENTALLOWANCE, fellowPayAllow => fellowPayAllow.fellowPayAllow, {
        cascade: ["insert", "update"]
    })
    fellowPayAllow: FELLOWPAYMENTALLOWANCE[];

    @OneToMany(() => ASACTUALITEMPURCHASE, ItemPurTranNo => ItemPurTranNo.ItemPurTranNo, {
        cascade: ["insert", "update"]
    })
    ItemPurTranNo: ASACTUALITEMPURCHASE[];

    @OneToMany(() => MSTFELLOWI, fellowITran => fellowITran.fellowITran, {
        cascade: ["insert", "update"]
    })
    fellowITran: MSTFELLOWI[];

    @OneToMany(() => FELLOWPAYMENTLEAVE, fellowPayAllowPAyment => fellowPayAllowPAyment.fellowPayAllowPAyment, {
        cascade: ["insert", "update"]
    })
    fellowPayAllowPAyment: MSTFELLOWI[];

    @OneToMany(() => PROGRESSREPORTSIXMONTH, sixMonthTran => sixMonthTran.sixMonthTran, {
        cascade: ["insert", "update"]
    })
    sixMonthTran: PROGRESSREPORTSIXMONTH[];

    @OneToMany(() => PROGRESSREPORTMIDTERM, midTermTran => midTermTran.midTermTran, {
        cascade: ["insert", "update"]
    })
    midTermTran: PROGRESSREPORTMIDTERM[];

    @OneToMany(() => PROGRESSREPORTYEARLY, yearReportTran => yearReportTran.yearReportTran, {
        cascade: ["insert", "update"]
    })
    yearReportTran: PROGRESSREPORTYEARLY[];

    @OneToMany(() => PROGRESSREPORTYEARLYATTACH, yearReportAttachTran => yearReportAttachTran.yearReportAttachTran, {
        cascade: ["insert", "update"]
    })
    yearReportAttachTran: PROGRESSREPORTYEARLYATTACH[];

    @OneToMany(() => PROGRESSREPORTMIDTERMATTACH, midtermReportAttachTran => midtermReportAttachTran.midtermReportAttachTran, {
        cascade: ["insert", "update"]
    })
    midtermReportAttachTran: PROGRESSREPORTMIDTERMATTACH[];

    @OneToMany(() => PROGRESSREPORTFINAL, finalReportTran => finalReportTran.finalReportTran, {
        cascade: ["insert", "update"]
    })
    finalReportTran: PROGRESSREPORTFINAL[];

    @OneToMany(() => PROGRESSREPORTFINALATTACH, finalReportAttachTran => finalReportAttachTran.finalReportAttachTran, {
        cascade: ["insert", "update"]
    })
    finalReportAttachTran: PROGRESSREPORTFINALATTACH[];

    @OneToMany(() => REQUESTTRAVELPERMISSIONATTACH, travelAttachTran => travelAttachTran.travelAttachTran, {
        cascade: ["insert", "update"]
    })
    travelAttachTran: REQUESTTRAVELPERMISSIONATTACH[];

    @OneToMany(() => TRAVELPLANAME, travelNameTran => travelNameTran.travelNameTran, {
        cascade: ["insert", "update"]
    })
    travelNameTran: TRAVELPLANAME[];

    @OneToMany(() => ASACTUALTRAVELESTIMATEATTACH, estTravelAttach => estTravelAttach.estTravelAttach, {
        cascade: ["insert", "update"]
    })
    estTravelAttach: ASACTUALTRAVELESTIMATEATTACH[];

    @OneToMany(() => SANCTIONAMOUNT, sancamount => sancamount.sancamount, {
        cascade: ["insert", "update"]
    })
    sancamount: SANCTIONAMOUNT[];

    @OneToMany(() => TRNPMSPROPOSALTABLEATTACH, tableattach => tableattach.tableattach, {
        cascade: ["insert", "update"]
    })
    tableattach: TRNPMSPROPOSALTABLEATTACH[];


    @OneToMany(() => TRNPMSBUDGETTABLEATTACH, tablebudgetattach => tablebudgetattach.tablebudgetattach, {
        cascade: ["insert", "update"]
    })
    tablebudgetattach: TRNPMSBUDGETTABLEATTACH[];

    @OneToMany(() => TRNBUDGETPERMISSIONCHANNEL, Budgetchannel => Budgetchannel.Budgetchannel, {
        cascade: ["insert", "update"]
    })
    Budgetchannel: TRNBUDGETPERMISSIONCHANNEL[];

    @OneToMany(() => TRNPMSPROPOSALBUDGETHEAD, budgethead => budgethead.budgethead, {
        cascade: ["insert", "update"]
    })
    budgethead: TRNPMSPROPOSALBUDGETHEAD[];

    @OneToMany(() => TRNPMSPROPOSALSANCTIONBUDGETCHANNEL, budgetheadsanction => budgetheadsanction.budgetheadsanction, {
        cascade: ["insert", "update"]
    })
    budgetheadsanction: TRNPMSPROPOSALSANCTIONBUDGETCHANNEL[];
}