import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { FELLOWPAYMENTALLOWANCE } from "./FELLOWPAYMENTALLOWANCE.entity";
import { MSTALLOWANCE } from "./MSTALLOWANCE.entity";
import { MSTFELLOW } from "./MSTFELLOW.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";

@Index("IDX_MSTFELLOWI_FELLOW_ID", ["FELLOW_ID"])
@Index("IDX_MSTFELLOWI_TRAN_NO", ["TRAN_NO"])
@Entity()
export class MSTFELLOWI {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    FELLOW_ID: number
    @ManyToOne(() => MSTFELLOW, (fellowI) => fellowI.fellowI, {
        cascade: true
    })
    @JoinColumn({ name: "FELLOW_ID" })
    fellowI: MSTFELLOW[];

    @Column()
    ALLOWANCE_NAME: string

    @Column()
    ALLOWANCE_ID: number

    @ManyToOne(() => MSTALLOWANCE, (fellowIallowance) => fellowIallowance.fellowIallowance, {
        cascade: true
    })
    @JoinColumn({ name: "ALLOWANCE_ID" })
    fellowIallowance: MSTALLOWANCE[];

    @Column({ nullable: true })
    TRAN_NO: number

    @ManyToOne(() => TRNPMSPROPOSAL, (fellowITran) => fellowITran.fellowITran, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    fellowITran: TRNPMSPROPOSAL[];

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