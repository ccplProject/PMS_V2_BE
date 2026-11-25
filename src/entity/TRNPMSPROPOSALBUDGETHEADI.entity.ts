import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { MSTBANK } from "./MSTBANK.entity";
import { MSTBANKBRANCH } from "./MSTBANKBRANCH.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";

@Index("IDX_TRNPMSPROPOSALBUDGETHEADI_TRAN_NO", ["TRAN_NO"])
@Entity()
export class TRNPMSPROPOSALBUDGETHEADI {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    TRAN_NO: number

    @ManyToOne(() => TRNPMSPROPOSAL, (budgetTran) => budgetTran.budgetTran, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    budgetTran: TRNPMSPROPOSAL[];

    // @Column({ nullable: true })
    // DATE: string

    // @Column()
    // RECEIPT_CODE_NUMBER: number

    // @Column()
    // PAYMENT_CODE_NUMBER: number

    @Column()
    BANK_CODE: number
    

    @Column()
    BANK_BRANCH_ID: number
   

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