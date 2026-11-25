import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { FELLOWPAYMENT } from "./FELLOWPAYMENT.entity";
import { MSTFELLOW } from "./MSTFELLOW.entity";
import { MSTFELLOW_ALLOWANCE } from "./MSTFELLOW_ALLOWANCE.entity"
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity"

@Index("IDX_FELLOWPAYMENTLEAVE_TRAN_NO", ["TRAN_NO"])
@Index("IDX_FELLOWPAYMENTLEAVE_FELLOW_ID", ["FELLOW_ID"])
@Index("IDX_FELLOWPAYMENTLEAVE_FELLOW_PAYMENT_ID", ["FELLOW_PAYMENT_ID"])
@Entity()
export class FELLOWPAYMENTLEAVE {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column({ nullable: true })
    TRAN_NO: number

    @ManyToOne(() => TRNPMSPROPOSAL, (fellowPayAllowPAyment) => fellowPayAllowPAyment.fellowPayAllowPAyment, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    fellowPayAllowPAyment: TRNPMSPROPOSAL[];


    @Column({ nullable: true })
    FELLOW_ID: number

    @ManyToOne(() => MSTFELLOW, (fellowLeave) => fellowLeave.fellowLeave, {
        cascade: true
    })
    @JoinColumn({ name: "FELLOW_ID" })
    fellowLeave: MSTFELLOW[];

    @Column({ nullable: true })
    FELLOW_PAYMENT_ID: number

    @ManyToOne(() => FELLOWPAYMENT, (FellowPayallowance) => FellowPayallowance.FellowPayallowance, {
        cascade: true
    })
    @JoinColumn({ name: "FELLOW_PAYMENT_ID" })
    FellowPayallowance: FELLOWPAYMENT[];


    @Column({ nullable: true })
    LEAVE_DATE: string

    @Column({ nullable: true })
    LEAVE_COMMENT: string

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