import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { MSTDOCTYPE } from "./MSTDOCTYPE.entity";
import { PROGRESSREPORTFINAL } from "./PROGRESSREPORTFINAL.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";

@Index("IDX_PROGRESSREPORTFINALATTACH_TRAN_NO", ["TRAN_NO"])
@Entity()
export class PROGRESSREPORTFINALATTACH {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    TRAN_NO: number

    @ManyToOne(() => TRNPMSPROPOSAL, (finalReportAttachTran) => finalReportAttachTran.finalReportAttachTran, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    finalReportAttachTran: TRNPMSPROPOSAL[];

    @Column({ nullable: true })
    DOC_CODE: number

    @ManyToOne(() => MSTDOCTYPE, (finalReportAttachDoc) => finalReportAttachDoc.finalReportAttachDoc, {
        cascade: true
    })
    @JoinColumn({ name: "DOC_CODE" })
    finalReportAttachDoc: MSTDOCTYPE[];

    @Column({ nullable: true })
    ATTACH_PATH: string

    @Column({ nullable: true })
    ID: number

    @ManyToOne(() => PROGRESSREPORTFINAL, (finalReportCode) => finalReportCode.finalReportCode, {
        cascade: true
    })
    @JoinColumn({ name: "ID" })
    finalReportCode: PROGRESSREPORTFINAL[];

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
