import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { PROGRESSREPORTFINALATTACH } from "./PROGRESSREPORTFINALATTACH.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity"

@Index("IDX_PROGRESSREPORTFINAL_TRAN_NO", ["TRAN_NO"])
@Entity()
export class PROGRESSREPORTFINAL {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    TRAN_NO: number

    @ManyToOne(() => TRNPMSPROPOSAL, (finalReportTran) => finalReportTran.finalReportTran, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    finalReportTran: TRNPMSPROPOSAL[];

    @CreateDateColumn({ nullable: true })
    DATE: Date

    @Column({ nullable: true })
    FUNDING_AGENCY_STATUS: number

    @Column({ nullable: true })
    AGENCY_DATE: string

    @Column({ nullable: true })
    ADDED_BY: number

    @Column({ nullable: true })
    FINANCIAL_YEAR: string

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
    PROJECT_YEAR: number

    @Column({ nullable: true })
    COMPLETION_DATE: string

    @Column({ nullable: true })
    SANCTIONED_AMOUNT: string

    @Column({ nullable: true })
    RECEIVED_AMOUNT: string

    @Column({ nullable: true })
    EXPENDITURE_AMOUNT: string

    @Column({ nullable: true })
    UNSPENT_BALANCE: string

    @Column({ type: 'text', nullable: true })
    ACHIEVEMENT_SUMMARY: string

    @Column({ type: 'text', nullable: true })
    REMARKS: string

    @OneToMany(() => PROGRESSREPORTFINALATTACH, finalReportCode => finalReportCode.finalReportCode, {
        cascade: ["insert", "update"]
    })
    finalReportCode: PROGRESSREPORTFINALATTACH[];

}