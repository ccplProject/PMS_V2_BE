import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { FELLOWPAYMENT } from "./FELLOWPAYMENT.entity";
import { MSTALLOWANCE } from "./MSTALLOWANCE.entity";
import { MSTFELLOW } from "./MSTFELLOW.entity";
import { MSTFELLOWI } from "./MSTFELLOWI.entity";
import { MSTFELLOW_ALLOWANCE } from "./MSTFELLOW_ALLOWANCE.entity"
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity"

@Index("IDX_FELLOWPAYMENTALLOWANCE_TRAN_NO", ["TRAN_NO"])
@Index("IDX_FELLOWPAYMENTALLOWANCE_FELLOW_ID", ["FELLOW_ID"])
@Index("IDX_FELLOWPAYMENTALLOWANCE_FELLOW_PAYMENT_ID", ["FELLOW_PAYMENT_ID"])
@Entity()
export class FELLOWPAYMENTALLOWANCE {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column({ nullable: true })
    TRAN_NO: number

    @ManyToOne(() => TRNPMSPROPOSAL, (fellowPayAllow) => fellowPayAllow.fellowPayAllow, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    fellowPayAllow: TRNPMSPROPOSAL[];


    @Column({ nullable: true })
    FELLOW_ID: number

    @ManyToOne(() => MSTFELLOW, (fellowPayAllowID) => fellowPayAllowID.fellowPayAllowID, {
        cascade: true
    })
    @JoinColumn({ name: "FELLOW_ID" })
    fellowPayAllowID: MSTFELLOW[];

    @Column({ nullable: true })
    FELLOW_PAYMENT_ID: number

    @ManyToOne(() => FELLOWPAYMENT, (FellowPayallowance) => FellowPayallowance.FellowPayallowance, {
        cascade: true
    })
    @JoinColumn({ name: "FELLOW_PAYMENT_ID" })
    FellowPayallowance: FELLOWPAYMENT[];

    @Column({ nullable: true })
    MSTFELLOW_ALLOWANCE_ID: number

    @ManyToOne(() => MSTALLOWANCE, (FellowPayAllow) => FellowPayAllow.FellowPayAllow, {
        cascade: true
    })
    @JoinColumn({ name: "MSTFELLOW_ALLOWANCE_ID" })
    FellowPayAllow: MSTALLOWANCE[];


    @Column({ nullable: true })
    ALLOWANCE_AMOUNT: string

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