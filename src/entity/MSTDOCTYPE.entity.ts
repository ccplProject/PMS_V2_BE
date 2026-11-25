import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { ASACTUALITEMPURCHASEATTACH } from "./ASACTUALITEMPURCHASEATTACH.entity";
import { ASACTUALTRAVELESTIMATEATTACH } from "./ASACTUALTRAVELESTIMATEATTACH.entity";
import { MSTDOCUMENT_FLOW_MASTER } from "./MSTDOCUMENT_FLOW_MASTER.entity";
import { PAGEDOCMAPPING } from "./PAGEDOCMAPPING.entity";
import { PROGRESSREPORTFINALATTACH } from "./PROGRESSREPORTFINALATTACH.entity";
import { PROGRESSREPORTMIDTERMATTACH } from "./PROGRESSREPORTMIDTERMATTACH.entity";
import { PROGRESSREPORTYEARLYATTACH } from "./PROGRESSREPORTYEARLYATTACH.entity";
import { PROJECTPAYMENT } from "./PROJECTPAYMENT.entity";
import { REQUESTITEMPURCHASEPERMISSIONATTACH } from "./REQUESTITEMPURCHASEPERMISSIONATTACH.entity";
import { REQUESTTRAVELPERMISSIONATTACH } from "./REQUESTTRAVELPERMISSIONATTACH.entity";
import { TRNPMSBUDGETTABLEATTACH } from "./TRNPMSBUDGETTABLEATTACH.entity";
import { TRNPMSPROPOSALATTACH } from "./TRNPMSPROPOSALATTACH.entity";
import { TRNPMSPROPOSALFUNDINGAGENCIESATTACH } from "./TRNPMSPROPOSALFUNDINGAGENCIESATTACH.entity";
import { TRNPMSPROPOSALTABLEATTACH } from "./TRNPMSPROPOSALTABLEATTACH.entity";
import { TRNPMSPROPOSALTABLETRAVELATTACH } from "./TRNPMSPROPOSALTABLETRAVELATTACH.entity";

@Entity()
export class MSTDOCTYPE {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column({ nullable: true })
    NAME: string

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

    @OneToMany(() => TRNPMSPROPOSALATTACH, proposalAttachment => proposalAttachment.document, {
        cascade: ["insert", "update"]
    })
    proposalAttachment: TRNPMSPROPOSALATTACH[];

    @OneToMany(() => PAGEDOCMAPPING, paDocMapping => paDocMapping.document, {
        cascade: ["insert", "update"]
    })
    paDocMapping: PAGEDOCMAPPING[];

    @OneToMany(() => MSTDOCUMENT_FLOW_MASTER, mstDocFlowMaster => mstDocFlowMaster.mstDocFlowMaster, {
        cascade: ["insert", "update"]
    })
    mstDocFlowMaster: MSTDOCUMENT_FLOW_MASTER[];

    @OneToMany(() => TRNPMSPROPOSALFUNDINGAGENCIESATTACH, fundingAgencyAttachDoc => fundingAgencyAttachDoc.fundingAgencyAttachDoc, {
        cascade: ["insert", "update"]
    })
    fundingAgencyAttachDoc: TRNPMSPROPOSALFUNDINGAGENCIESATTACH[];

    @OneToMany(() => PROJECTPAYMENT, paymentDoc => paymentDoc.paymentDoc, {
        cascade: ["insert", "update"]
    })
    paymentDoc: PROJECTPAYMENT[];

    @OneToMany(() => REQUESTTRAVELPERMISSIONATTACH, travelDoc => travelDoc.travelDoc, {
        cascade: ["insert", "update"]
    })
    travelDoc: REQUESTTRAVELPERMISSIONATTACH[];

    @OneToMany(() => ASACTUALTRAVELESTIMATEATTACH, esttravelDoc => esttravelDoc.esttravelDoc, {
        cascade: ["insert", "update"]
    })
    esttravelDoc: ASACTUALTRAVELESTIMATEATTACH[];

    @OneToMany(() => REQUESTITEMPURCHASEPERMISSIONATTACH, itemDoc => itemDoc.itemDoc, {
        cascade: ["insert", "update"]
    })
    itemDoc: REQUESTITEMPURCHASEPERMISSIONATTACH[];

    @OneToMany(() => ASACTUALITEMPURCHASEATTACH, itemPurDoc => itemPurDoc.itemPurDoc, {
        cascade: ["insert", "update"]
    })
    itemPurDoc: ASACTUALITEMPURCHASEATTACH[];

    @OneToMany(() => PROGRESSREPORTYEARLYATTACH, yearReportAttachDoc => yearReportAttachDoc.yearReportAttachDoc, {
        cascade: ["insert", "update"]
    })
    yearReportAttachDoc: PROGRESSREPORTYEARLYATTACH[];

    @OneToMany(() => PROGRESSREPORTMIDTERMATTACH, midTermReportAttachDoc => midTermReportAttachDoc.midTermReportAttachDoc, {
        cascade: ["insert", "update"]
    })
    midTermReportAttachDoc: PROGRESSREPORTMIDTERMATTACH[];

    @OneToMany(() => PROGRESSREPORTFINALATTACH, finalReportAttachDoc => finalReportAttachDoc.finalReportAttachDoc, {
        cascade: ["insert", "update"]
    })
    finalReportAttachDoc: PROGRESSREPORTFINALATTACH[];

    @OneToMany(() => TRNPMSPROPOSALTABLEATTACH, tableAttachDoc => tableAttachDoc.tableAttachDoc, {
        cascade: ["insert", "update"]
    })
    tableAttachDoc: TRNPMSPROPOSALTABLEATTACH[];

    @OneToMany(() => TRNPMSPROPOSALTABLETRAVELATTACH, tabletravelAttachDoc => tabletravelAttachDoc.tabletravelAttachDoc, {
        cascade: ["insert", "update"]
    })
    tabletravelAttachDoc: TRNPMSPROPOSALTABLETRAVELATTACH[];

    @OneToMany(() => TRNPMSBUDGETTABLEATTACH, tableAttachBudgetDoc => tableAttachBudgetDoc.tableAttachBudgetDoc, {
        cascade: ["insert", "update"]
    })
    tableAttachBudgetDoc: TRNPMSBUDGETTABLEATTACH[];
}