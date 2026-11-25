

import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { MSTDOCTYPE } from "./MSTDOCTYPE.entity";
import { PROGRESSREPORTMIDTERM } from "./PROGRESSREPORTMIDTERM.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";

@Index("IDX_PROGRESSREPORTMIDTERMATTACH_TRAN_NO", ["TRAN_NO"])
@Entity()
export class PROGRESSREPORTMIDTERMATTACH {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    TRAN_NO: number

    @ManyToOne(() => TRNPMSPROPOSAL, (midtermReportAttachTran) => midtermReportAttachTran.midtermReportAttachTran, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    midtermReportAttachTran: TRNPMSPROPOSAL[];

    @Column({ nullable: true })
    DOC_CODE: number

    @ManyToOne(() => MSTDOCTYPE, (midTermReportAttachDoc) => midTermReportAttachDoc.midTermReportAttachDoc, {
        cascade: true
    })
    @JoinColumn({ name: "DOC_CODE" })
    midTermReportAttachDoc: MSTDOCTYPE[];

    @Column({ nullable: true })
    ATTACH_PATH: string

    @Column({ nullable: true })
    ID: number

    @ManyToOne(() => PROGRESSREPORTMIDTERM, (midTermReportCode) => midTermReportCode.midTermReportCode, {
        cascade: true
    })
    @JoinColumn({ name: "ID" })
    midTermReportCode: PROGRESSREPORTMIDTERM[];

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
}
