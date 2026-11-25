import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { FELLOWPAYMENT } from "./FELLOWPAYMENT.entity";
import { MSTFELLOW } from "./MSTFELLOW.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity"

@Index("IDX_FELLOWPAYMENTI_TRAN_NO", ["TRAN_NO"])
@Index("IDX_FELLOWPAYMENTI_FELLOW_ID", ["FELLOW_ID"])
@Index("IDX_FELLOWPAYMENTI_FELLOW_PAYMENT_ID", ["FELLOW_PAYMENT_ID"])
@Entity()
export class FELLOWPAYMENTI {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column({ nullable: true })
    TRAN_NO: number

    @ManyToOne(() => TRNPMSPROPOSAL, (fellowPayITran) => fellowPayITran.fellowPayITran, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    fellowPayITran: TRNPMSPROPOSAL[];


    @Column({ nullable: true })
    FELLOW_ID: number

    @ManyToOne(() => MSTFELLOW, (fellowPayI) => fellowPayI.fellowPayI, {
        cascade: true
    })
    @JoinColumn({ name: "FELLOW_ID" })
    fellowPayI: MSTFELLOW[];

    @Column({ nullable: true })
    FELLOW_PAYMENT_ID: number

    @ManyToOne(() => FELLOWPAYMENT, (Fellowallowance) => Fellowallowance.Fellowallowance, {
        cascade: true
    })
    @JoinColumn({ name: "FELLOW_PAYMENT_ID" })
    Fellowallowance: FELLOWPAYMENT[];

    @Column({ nullable: true })
    START_DATE: string

    @Column({ nullable: true })
    END_DATE: string

    @Column({ nullable: true })
    FELLOWSHIP: string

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