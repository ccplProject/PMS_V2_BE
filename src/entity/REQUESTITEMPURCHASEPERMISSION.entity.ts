import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryColumn, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { ASACTUALITEMPURCHASE } from "./ASACTUALITEMPURCHASE.entity";
import { MSTPROJECTITEMHEAD } from "./MSTPROJECTITEMHEAD.entity";
import { MSTPROJECTITEMSUBHEAD } from "./MSTPROJECTITEMSUBHEAD.entity";
import { MSTPURCHASEMODES } from "./MSTPURCHASEMODES.entity";
import { REQUESTITEMPURCHASEPERMISSIONATTACH } from "./REQUESTITEMPURCHASEPERMISSIONATTACH.entity";
import { TRNITEMPURCHASEPERMISSIONCHANNEL } from "./TRNITEMPURCHASEPERMISSIONCHANNEL.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";

@Index("IDX_REQUESTITEMPURCHASEPERMISSION_TRAN_NO", ["TRAN_NO"])
@Index("IDX_REQUESTITEMPURCHASEPERMISSION_EMP_CODE", ["EMP_CODE"])
@Entity()
export class REQUESTITEMPURCHASEPERMISSION {

    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    TRAN_NO: number

    @ManyToOne(() => TRNPMSPROPOSAL, (itemTran) => itemTran.itemTran, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    itemTran: TRNPMSPROPOSAL[];

    @Column({ nullable: true })
    ITEM_TYPE: string

    @Column({ nullable: true })
    ITEM_HEAD_CODE: number

    @ManyToOne(() => MSTPROJECTITEMHEAD, (itemCode) => itemCode.itemCode, {
        cascade: true
    })
    @JoinColumn({ name: "ITEM_HEAD_CODE" })
    itemCode: MSTPROJECTITEMHEAD[];

    @Column({ nullable: true })
    ITEM_HEAD_NAME: string

    @Column({ nullable: true })
    ITEM_SUB_HEAD_CODE: number


    @ManyToOne(() => MSTPROJECTITEMSUBHEAD, (itemSubCode) => itemSubCode.itemSubCode, {
        cascade: true
    })
    @JoinColumn({ name: "ITEM_SUB_HEAD_CODE" })
    itemSubCode: MSTPROJECTITEMSUBHEAD[];

    @Column({ nullable: true })
    ITEM_SUB_HEAD_NAME: string

    @Column({ nullable: true })
    ITEM_QTY: number

    @Column({ nullable: true })
    ITEM_COST: string

    @Column({ nullable: true })
    IS_APPROVED_TECHNICALC: number

    @Column({ nullable: true })
    ITEM_SELECT_MODE_PURCHASE: number

    @Column({ nullable: true })
    ITEM_SELECT_MODE_PURCHASE_NAME: string

    @ManyToOne(() => MSTPURCHASEMODES, (itemPurMode) => itemPurMode.itemPurMode, {
        cascade: true
    })
    @JoinColumn({ name: "ITEM_SELECT_MODE_PURCHASE" })
    itemPurMode: MSTPURCHASEMODES[];

    @Column({ nullable: true })
    STATUS_DATE: string

    @Column({ nullable: true })
    TECHNICALC_USER_CODE: number

    @Column({ nullable: true })
    TECHNICALC_USER_COMMENT: string

    @Column({ nullable: true })
    COMMENT: string

    @Column({ nullable: true })
    TECHNICALC_ATTACH_PATH: string

    @Column({ nullable: true })
    HOD_COMMENT: string

    @Column({ nullable: true })
    HOD_APPROVAL: number

    @Column({ nullable: true })
    HOD_APPROVAL_DATE: string

    @Column({ nullable: true })
    TABLE_COMMENT: string

    @Column({ nullable: true })
    TABLE_NAME: string

    @Column({ nullable: true })
    CHANNEL_APPROVAL_ALLOCATION: number

    @Column({ nullable: true })
    DEPARTMENT_ALLOCATED_TABLE: number

    @Column({ nullable: true })
    CHANNEL_APPROVAL_ALLOCATION_DATE: Date

    @Column({ nullable: true })
    USER_CODE: number

    @Column({ nullable: true })
    EMP_CODE: number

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

    // NEW: project year (1 or 2) of this record; null = year 1 (records made before two-year handling)
    @Column({ nullable: true })
    PROJECT_YEAR: number


    @OneToMany(() => REQUESTITEMPURCHASEPERMISSIONATTACH, itemAttachTran => itemAttachTran.itemAttachTran, {
        cascade: ["insert", "update"]
    })
    itemAttachTran: REQUESTITEMPURCHASEPERMISSIONATTACH[];


    @OneToMany(() => TRNITEMPURCHASEPERMISSIONCHANNEL, ItemID => ItemID.ItemID, {
        cascade: ["insert", "update"]
    })
    ItemID: TRNITEMPURCHASEPERMISSIONCHANNEL[];

    @OneToMany(() => ASACTUALITEMPURCHASE, ItemPermission => ItemPermission.ItemPermission, {
        cascade: ["insert", "update"]
    })
    ItemPermission: ASACTUALITEMPURCHASE[];


}