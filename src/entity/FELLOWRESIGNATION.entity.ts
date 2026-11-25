import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { MSTFELLOW } from "./MSTFELLOW.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";

@Index("IDX_FELLOWRESIGNATION_TRAN_NO", ["TRAN_NO"])
@Index("IDX_FELLOWRESIGNATION_FELLOW_ID", ["FELLOW_ID"])
@Entity()
export class FELLOWRESIGNATION {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column({ nullable: true })
    TRAN_NO: number

    @ManyToOne(() => TRNPMSPROPOSAL, (fellowResignTran) => fellowResignTran.fellowResignTran, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    fellowResignTran: TRNPMSPROPOSAL[];

    @Column({ nullable: true })
    FELLOW_ID: number

    @ManyToOne(() => MSTFELLOW, (fellowResID) => fellowResID.fellowResID, {
        cascade: true
    })
    @JoinColumn({ name: "FELLOW_ID" })
    fellowResID: MSTFELLOW[];

    @Column({ nullable: true })
    RESIGNATION_REASON: string

    @Column({ nullable: true })
    RESIGN_ATTACH: string

    @Column({ nullable: true })
    STATUS: number

    @Column({ nullable: true })
    DEPARTMENT_COMMENT: string

    @Column({ nullable: true })
    USER_CODE: number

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