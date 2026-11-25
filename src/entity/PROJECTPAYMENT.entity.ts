import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { MSTDOCTYPE } from "./MSTDOCTYPE.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";

@Index("IDX_PROJECTPAYMENT_TRAN_NO", ["TRAN_NO"])
@Entity()
export class PROJECTPAYMENT {

    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    TRAN_NO: number

    @ManyToOne(() => TRNPMSPROPOSAL, (paymentTran) => paymentTran.paymentTran, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    paymentTran: TRNPMSPROPOSAL[];

    @Column({ nullable: true })
    RECEIPT_NO: number

    @Column({ nullable: true })
    RECEIPT_DATE: string

    @Column({ nullable: true })
    DEPOSIT_AMOUNT: string

    @Column({ nullable: true })
    DATE: string

    @Column({ nullable: true })
    DOC_CODE: number

    @ManyToOne(() => MSTDOCTYPE, (paymentDoc) => paymentDoc.paymentDoc, {
        cascade: true
    })
    @JoinColumn({ name: "DOC_CODE" })
    paymentDoc: MSTDOCTYPE[];

    @Column({ nullable: true })
    RECEIPT_ATTACHMENT: string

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