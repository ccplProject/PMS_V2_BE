import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { MSTPROJECTITEMHEAD } from "./MSTPROJECTITEMHEAD.entity";
import { MSTPROJECTITEMSUBHEAD } from "./MSTPROJECTITEMSUBHEAD.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";
import { TRNPMSPROPOSALPROPOSEDBUDGET } from "./TRNPMSPROPOSALPROPOSEDBUDGET.entity";
import { TRNPMSPROPOSALPSANCTIONBUDGET } from "./TRNPMSPROPOSALPSANCTIONBUDGET.entity";

@Index("IDX_TRNPMSPROPOSALBUDGETHEAD_TRAN_NO", ["TRAN_NO"])
@Entity()
export class TRNPMSPROPOSALBUDGETHEAD {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column({ nullable: true })
    TRAN_NO: number
    @ManyToOne(() => TRNPMSPROPOSAL, (budgethead) => budgethead.budgethead, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    budgethead: TRNPMSPROPOSAL[];

    @Column()
    ITEM_HEAD_CODE: number
    @ManyToOne(() => MSTPROJECTITEMHEAD, (itemofHead) => itemofHead.itemofHead, {
        cascade: true
    })
    @JoinColumn({ name: "ITEM_HEAD_CODE" })
    itemofHead: MSTPROJECTITEMHEAD[];

    @Column({ nullable: true })
    ITEM_TYPE: string

    @Column({ nullable: true })
    BUDGET_HEAD: string

    @Column({ nullable: true })
    RECEIPT_HEAD: string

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

    @OneToMany(() => MSTPROJECTITEMSUBHEAD, itemSubHead => itemSubHead.itemHead, {
        cascade: ["insert", "update"]
    })
    itemSubHead: MSTPROJECTITEMSUBHEAD[];

    @OneToMany(() => TRNPMSPROPOSALPROPOSEDBUDGET, proposedBudget => proposedBudget.itemHead, {
        cascade: ["insert", "update"]
    })
    proposedBudget: TRNPMSPROPOSALPROPOSEDBUDGET[];

    @OneToMany(() => TRNPMSPROPOSALPSANCTIONBUDGET, SanctionBudgetItem => SanctionBudgetItem.SanctionBudgetItem, {
        cascade: ["insert", "update"]
    })
    SanctionBudgetItem: TRNPMSPROPOSALPSANCTIONBUDGET[];

}