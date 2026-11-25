import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { ASACTUALITEMPURCHASE } from "./ASACTUALITEMPURCHASE.entity";
import { MSTPROJECTITEMHEAD } from "./MSTPROJECTITEMHEAD.entity";
import { REQUESTITEMPURCHASEPERMISSION } from "./REQUESTITEMPURCHASEPERMISSION.entity";
import { TRNPMSPROPOSALPROPOSEDBUDGET } from "./TRNPMSPROPOSALPROPOSEDBUDGET.entity";
import { TRNPMSPROPOSALPSANCTIONBUDGET } from "./TRNPMSPROPOSALPSANCTIONBUDGET.entity";

@Entity()
export class MSTPROJECTITEMSUBHEAD {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column({ nullable: true })
    NAME: string

    @Column({ nullable: true })
    HEAD_ID: number
    @ManyToOne(() => MSTPROJECTITEMHEAD, (itemHead) => itemHead.itemSubHead, {
        cascade: true
    })
    @JoinColumn({ name: "HEAD_ID" })
    itemHead: MSTPROJECTITEMHEAD[];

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

    @OneToMany(() => TRNPMSPROPOSALPROPOSEDBUDGET, proposedBudget => proposedBudget.itemSubHead, {
        cascade: ["insert", "update"]
    })
    proposedBudget: TRNPMSPROPOSALPROPOSEDBUDGET[];

    @OneToMany(() => TRNPMSPROPOSALPSANCTIONBUDGET, SanctionBudgetItemSubHead => SanctionBudgetItemSubHead.SanctionBudgetItemSubHead, {
        cascade: ["insert", "update"]
    })
    SanctionBudgetItemSubHead: TRNPMSPROPOSALPSANCTIONBUDGET[];

    @OneToMany(() => REQUESTITEMPURCHASEPERMISSION, itemSubCode => itemSubCode.itemSubCode, {
        cascade: ["insert", "update"]
    })
    itemSubCode: REQUESTITEMPURCHASEPERMISSION[];

    @OneToMany(() => ASACTUALITEMPURCHASE, itemsubheadCode => itemsubheadCode.itemsubheadCode, {
        cascade: ["insert", "update"]
    })
    itemsubheadCode: ASACTUALITEMPURCHASE[];
}