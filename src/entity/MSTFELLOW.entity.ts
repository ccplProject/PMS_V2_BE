import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { FELLOWPAYMENT } from "./FELLOWPAYMENT.entity";
import { FELLOWPAYMENTALLOWANCE } from "./FELLOWPAYMENTALLOWANCE.entity";
import { FELLOWPAYMENTI } from "./FELLOWPAYMENTI.entity";
import { FELLOWPAYMENTLEAVE } from "./FELLOWPAYMENTLEAVE.entity";
import { FELLOWRESIGNATION } from "./FELLOWRESIGNATION.entity";
import { MSTFELLOWI } from "./MSTFELLOWI.entity";
import { MSTFELLOW_ALLOWANCE } from "./MSTFELLOW_ALLOWANCE.entity";
import { TRNFELLOWPERMISSIONCHANNEL } from "./TRNFELLOWPERMISSIONCHANNEL.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";

@Index("IDX_MSTFELLOW_TRAN_NO", ["TRAN_NO"])
@Index("IDX_MSTFELLOW_EMP_CODE", ["EMP_CODE"])
@Index("IDX_MSTFELLOW_USERNAME", ["USERNAME"])
@Entity()
export class MSTFELLOW {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column({ nullable: true })
    TRAN_NO: number

    @ManyToOne(() => TRNPMSPROPOSAL, (fellowTran) => fellowTran.fellowTran, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    fellowTran: TRNPMSPROPOSAL[];

    @Column({ nullable: true })
    EMP_CODE: number

    @Column({ nullable: true })
    NAME: string

    @Column({ nullable: true })
    JOINING_DATE: string

    @Column({ nullable: true })
    END_DATE: string

    @Column({ nullable: true })
    FELLOWSHIP: string

    @Column({ nullable: true })
    ATTACHMENT: string

    @Column({ nullable: true })
    CERTIFICATE: string

    @Column()
    PROJECT_OWNER_ID: number

    @Column({ nullable: true })
    HOD_COMMENT: string

    @Column({ nullable: true })
    HOD_APPROVAL: number

    @Column({ nullable: true })
    HOD_APPROVAL_DATE: Date

    @Column({ nullable: true })
    DEPT_COMMENT: string

    @Column({ nullable: true })
    TABLE_COMMENT: string

    @Column({ nullable: true })
    CHANNEL_APPROVAL_ALLOCATION: number

    @Column({ nullable: true })
    CHANNEL_APPROVAL_ALLOCATION_DATE: Date

    @Column({ nullable: true })
    EMAIL: string

    @Column({ nullable: true })
    CONTACT: string

    @Column({ nullable: true })
    DEPARTMENT_TABLE_ALLOCATION_STATUS: number

    @Column({ nullable: true })
    DEPARTMENT_TABLE_ALLOCATION_DATE: Date

    @Column({ nullable: true })
    DEPARTMENT_ALLOCATED_TABLE: string

    @Column({ nullable: true })
    USERNAME: string

    @Column({ nullable: true })
    PASSWORD: string

    @Column({ nullable: true })
    DATE: Date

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

   
    @OneToMany(() => MSTFELLOW_ALLOWANCE, fellowallowance => fellowallowance.allowance, {
        cascade: ["insert", "update"]
    })
    fellowallowance: MSTFELLOW_ALLOWANCE[];

    @OneToMany(() => MSTFELLOW_ALLOWANCE, fellowallowances => fellowallowances.fellow, {
        cascade: ["insert", "update"]
    })
    fellowallowances: MSTFELLOW_ALLOWANCE[];

    @OneToMany(() => FELLOWPAYMENT, fellowID => fellowID.fellowID, {
        cascade: ["insert", "update"]
    })
    fellowID: FELLOWPAYMENT[];

    @OneToMany(() => TRNFELLOWPERMISSIONCHANNEL, mstfellowID => mstfellowID.mstfellowID, {
        cascade: ["insert", "update"]
    })
    mstfellowID: TRNFELLOWPERMISSIONCHANNEL[];

    @OneToMany(() => FELLOWRESIGNATION, fellowResID => fellowResID.fellowResID, {
        cascade: ["insert", "update"]
    })
    fellowResID: FELLOWRESIGNATION[];

    @OneToMany(() => FELLOWPAYMENTI, fellowPayI => fellowPayI.fellowPayI, {
        cascade: ["insert", "update"]
    })
    fellowPayI: FELLOWPAYMENTI[];

    @OneToMany(() => FELLOWPAYMENTALLOWANCE, fellowPayAllowID => fellowPayAllowID.fellowPayAllowID, {
        cascade: ["insert", "update"]
    })
    fellowPayAllowID: FELLOWPAYMENTALLOWANCE[];

    
    @OneToMany(() => MSTFELLOWI, fellowI => fellowI.fellowI, {
        cascade: ["insert", "update"]
    })
    fellowI: MSTFELLOWI[];

    @OneToMany(() => FELLOWPAYMENTLEAVE, fellowLeave => fellowLeave.fellowLeave, {
        cascade: ["insert", "update"]
    })
    fellowLeave: FELLOWPAYMENTLEAVE[];
}