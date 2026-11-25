import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { FELLOWPAYMENTALLOWANCE } from "./FELLOWPAYMENTALLOWANCE.entity";
import { FELLOWPAYMENTI } from "./FELLOWPAYMENTI.entity";
import { MSTFELLOW } from "./MSTFELLOW.entity";
import { MSTFELLOW_ALLOWANCE } from "./MSTFELLOW_ALLOWANCE.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";

@Index("IDX_FELLOWPAYMENT_TRAN_NO", ["TRAN_NO"])
@Index("IDX_FELLOWPAYMENT_FELLOW_ID", ["FELLOW_ID"])
@Entity()
export class FELLOWPAYMENT {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column({ nullable: true })
    TRAN_NO: number

    @ManyToOne(() => TRNPMSPROPOSAL, (fellowPayTran) => fellowPayTran.fellowPayTran, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    fellowPayTran: TRNPMSPROPOSAL[];

    @Column({ nullable: true })
    FELLOW_ID: number

    @ManyToOne(() => MSTFELLOW, (fellowID) => fellowID.fellowID, {
        cascade: true
    })
    @JoinColumn({ name: "FELLOW_ID" })
    fellowID: MSTFELLOW[];

    @Column({ nullable: true })
    TOTAL_PAYMENT: string

    @Column({ nullable: true })
    PAYMENT_NUMBER: number

    @Column({ nullable: true })
    IS_APPROVED_PROJECT: number

    @Column({ nullable: true })
    STATUS_DATE: Date

    @Column({ nullable: true })
    DEPT_USER_CODE: number

    @Column({ nullable: true })
    PROJECT_USER_COMMENT: string

    @Column({ nullable: true })
    IS_APPROVED_FINANCE: number

    @Column({ nullable: true })
    FINANCE_USER_CODE: number

    @Column({ nullable: true })
    PAIDLEAVE: number

    @Column({ nullable: true })
    UNPAIDLEAVE: number

    @Column({ nullable: true })
    TOTALDAYS: number

    @Column({ nullable: true })
    FINANCE_USER_COMMENT: string

    @OneToMany(() => FELLOWPAYMENTI, Fellowallowance => Fellowallowance.Fellowallowance, {
        cascade: ["insert", "update"]
    })
    Fellowallowance: FELLOWPAYMENTI[];

    @OneToMany(() => FELLOWPAYMENTALLOWANCE, FellowPayallowance => FellowPayallowance.FellowPayallowance, {
        cascade: ["insert", "update"]
    })
    FellowPayallowance: FELLOWPAYMENTALLOWANCE[];

}