import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { MSTPROJECTITEMHEAD } from "./MSTPROJECTITEMHEAD.entity";
import { MSTPROJECTITEMSUBHEAD } from "./MSTPROJECTITEMSUBHEAD.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";
import { TRNPMSPROPOSALPROPOSEDBUDGET } from "./TRNPMSPROPOSALPROPOSEDBUDGET.entity";

@Index("IDX_TRNPMSPROPOSALPSANCTIONBUDGET_TRAN_NO", ["TRAN_NO"])
@Entity()
export class TRNPMSPROPOSALPSANCTIONBUDGET {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    TRAN_NO: number

    @Column()
    PROJECT_YEAR: number;

    @ManyToOne(() => TRNPMSPROPOSAL, (SanctionBudgetTran) => SanctionBudgetTran.SanctionBudgetTran, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    SanctionBudgetTran: TRNPMSPROPOSAL[];

    @Column({ nullable: true })
    ITEM_TYPE: string

    @Column()
    ITEM_HEAD_CODE: number
    @ManyToOne(() => MSTPROJECTITEMHEAD, (SanctionBudgetItem) => SanctionBudgetItem.SanctionBudgetItem, {
        cascade: true
    })
    @JoinColumn({ name: "ITEM_HEAD_CODE" })
    SanctionBudgetItem: MSTPROJECTITEMHEAD[];

    @Column()
    ITEM_SUB_HEAD_CODE: number
    @ManyToOne(() => MSTPROJECTITEMSUBHEAD, (SanctionBudgetItemSubHead) => SanctionBudgetItemSubHead.SanctionBudgetItemSubHead, {
        cascade: true
    })
    @JoinColumn({ name: "ITEM_SUB_HEAD_CODE" })
    SanctionBudgetItemSubHead: MSTPROJECTITEMSUBHEAD[];

    @Column({ nullable: true })
    ITEM_QTY: string

    @Column({ nullable: true })
    ITEM_COST: string

    @Column({ nullable: true })
    YEAR: string

    @Column({ nullable: true })
    ITEM_SANC_COST: string

    @Column({ nullable: true })
    ITEM_SANC_COST_TOTAL: string

    // NEW: amount carried forward from the previous year (already included in ITEM_SANC_COST); null = none
    @Column({ nullable: true })
    CARRY_FORWARD: string

    @Column({ nullable: true })
    BUDGET_HEAD: string

    @Column({ nullable: true })
    PURCHASE_END_DATE: string

    @Column({ nullable: true })
    HOD_APPROVAL: Number

    @Column({ nullable: true })
    HOD_COMMENT: string

    @Column({ nullable: true })
    HOD_APPROVAL_DATE: Date

    @Column({ nullable: true })
    DEPARTMENT_APPROVAL: Number

    @Column({ nullable: true })
    DEPARTMENT_COMMENT: string

    @Column({ nullable: true })
    DEPARTMENT_APPROVAL_DATE: Date

    @Column({ nullable: true })
    DEPARTMENT_ALLOCATED_TABLE: number

    @Column({ nullable: true })
    TABLE_APPROVAL: Number

    @Column({ nullable: true })
    TABLE_COMMENT: string

    @Column({ nullable: true })
    TABLE_APPROVAL_DATE: Date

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

    @Column({ nullable: true })
    PROPOSEDBUD: number
    @ManyToOne(() => TRNPMSPROPOSALPROPOSEDBUDGET, (prosanctionedbudget) => prosanctionedbudget.prosanctionedbudget, {
        cascade: true
    })
    @JoinColumn({ name: "PROPOSEDBUD" })
    prosanctionedbudget: TRNPMSPROPOSALPROPOSEDBUDGET[];
}