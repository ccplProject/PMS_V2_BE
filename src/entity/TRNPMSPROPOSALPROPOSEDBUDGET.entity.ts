import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { MSTPROJECTITEMHEAD } from "./MSTPROJECTITEMHEAD.entity";
import { MSTPROJECTITEMSUBHEAD } from "./MSTPROJECTITEMSUBHEAD.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";
import { TRNPMSPROPOSALPSANCTIONBUDGET } from "./TRNPMSPROPOSALPSANCTIONBUDGET.entity";

@Index("IDX_TRNPMSPROPOSALPROPOSEDBUDGET_TRAN_NO", ["TRAN_NO"])
@Entity()
export class TRNPMSPROPOSALPROPOSEDBUDGET {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    TRAN_NO: number
    @ManyToOne(() => TRNPMSPROPOSAL, (proposal) => proposal.proposedBudget, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    proposal: TRNPMSPROPOSAL[];

    @Column({ nullable: true })
    ITEM_TYPE: string

    @Column()
    ITEM_HEAD_CODE: number
    @ManyToOne(() => MSTPROJECTITEMHEAD, (itemHead) => itemHead.proposedBudget, {
        cascade: true
    })
    @JoinColumn({ name: "ITEM_HEAD_CODE" })
    itemHead: MSTPROJECTITEMHEAD[];

    @Column({ nullable: true })
    ITEM_HEAD_NAME: string

    @Column()
    ITEM_SUB_HEAD_CODE: number
    @ManyToOne(() => MSTPROJECTITEMSUBHEAD, (itemSubHead) => itemSubHead.proposedBudget, {
        cascade: true
    })
    @JoinColumn({ name: "ITEM_SUB_HEAD_CODE" })
    itemSubHead: MSTPROJECTITEMSUBHEAD[];

    @Column({ nullable: true })
    ITEM_SUB_HEAD_NAME: string

    @Column({ nullable: true })
    ITEM_QTY: string

    @Column({ nullable: true })
    ITEM_COST: string

    @Column({ nullable: true })
    YEAR: string

    @Column({ nullable: true })
    PROJECT_YEAR: number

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
 
    @OneToMany(() => TRNPMSPROPOSALPSANCTIONBUDGET, prosanctionedbudget => prosanctionedbudget.prosanctionedbudget, {
        cascade: ["insert", "update"]
    })
    prosanctionedbudget: TRNPMSPROPOSALPSANCTIONBUDGET[];

}