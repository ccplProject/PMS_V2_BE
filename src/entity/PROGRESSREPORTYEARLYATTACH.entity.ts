import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { MSTDOCTYPE } from "./MSTDOCTYPE.entity";
import { PROGRESSREPORTYEARLY } from "./PROGRESSREPORTYEARLY.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";

@Index("IDX_PROGRESSREPORTYEARLYATTACH_TRAN_NO", ["TRAN_NO"])
@Entity()
export class PROGRESSREPORTYEARLYATTACH {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    TRAN_NO: number

    @ManyToOne(() => TRNPMSPROPOSAL, (yearReportAttachTran) => yearReportAttachTran.yearReportAttachTran, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    yearReportAttachTran: TRNPMSPROPOSAL[];

    @Column({ nullable: true })
    DOC_CODE: number

    @ManyToOne(() => MSTDOCTYPE, (yearReportAttachDoc) => yearReportAttachDoc.yearReportAttachDoc, {
        cascade: true
    })
    @JoinColumn({ name: "DOC_CODE" })
    yearReportAttachDoc: MSTDOCTYPE[];

    @Column({ nullable: true })
    ATTACH_PATH: string

    @Column({ nullable: true })
    ID: number

    @ManyToOne(() => PROGRESSREPORTYEARLY, (yearReportCode) => yearReportCode.yearReportCode, {
        cascade: true
    })
    @JoinColumn({ name: "ID" })
    yearReportCode: PROGRESSREPORTYEARLY[];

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
