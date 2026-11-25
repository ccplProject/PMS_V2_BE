import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { ASACTUALITEMPURCHASE } from "./ASACTUALITEMPURCHASE.entity";
import { MSTPROJECTITEMSUBHEAD } from "./MSTPROJECTITEMSUBHEAD.entity";
import { REQUESTITEMPURCHASEPERMISSION } from "./REQUESTITEMPURCHASEPERMISSION.entity";
import { TRNPMSPROPOSALBUDGETHEAD } from "./TRNPMSPROPOSALBUDGETHEAD.entity";
import { TRNPMSPROPOSALPROPOSEDBUDGET } from "./TRNPMSPROPOSALPROPOSEDBUDGET.entity";
import { TRNPMSPROPOSALPSANCTIONBUDGET } from "./TRNPMSPROPOSALPSANCTIONBUDGET.entity";

@Entity()
export class MSTPROJECTITEMHEAD {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column({ nullable: true })
    NAME: string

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

    @Column({ nullable: true })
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

    @OneToMany(() => REQUESTITEMPURCHASEPERMISSION, itemCode => itemCode.itemCode, {
        cascade: ["insert", "update"]
    })
    itemCode: REQUESTITEMPURCHASEPERMISSION[];

    @OneToMany(() => ASACTUALITEMPURCHASE, itemheadCode => itemheadCode.itemheadCode, {
        cascade: ["insert", "update"]
    })
    itemheadCode: ASACTUALITEMPURCHASE[];

    @OneToMany(() => TRNPMSPROPOSALBUDGETHEAD, itemofHead => itemofHead.itemofHead, {
        cascade: ["insert", "update"]
    })
    itemofHead: TRNPMSPROPOSALBUDGETHEAD[];
}