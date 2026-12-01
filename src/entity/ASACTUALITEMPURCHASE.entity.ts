import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { ASACTUALITEMPURCHASEATTACH } from "./ASACTUALITEMPURCHASEATTACH.entity";
import { ASACTUALTRAVELESTIMATEATTACH } from "./ASACTUALTRAVELESTIMATEATTACH.entity";
import { MSTPROJECTITEMHEAD } from "./MSTPROJECTITEMHEAD.entity"
import { MSTPROJECTITEMSUBHEAD } from "./MSTPROJECTITEMSUBHEAD.entity"
import { MSTPURCHASEMODES } from "./MSTPURCHASEMODES.entity";
import { MSTTRAVELMODES } from "./MSTTRAVELMODES.entity";
import { REQUESTITEMPURCHASEPERMISSION } from "./REQUESTITEMPURCHASEPERMISSION.entity"
import { REQUESTTRAVELPERMISSION } from "./REQUESTTRAVELPERMISSION.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";

@Index("IDX_ASACTUALITEMPURCHASE_TRAN_NO", ["TRAN_NO"])
@Index("IDX_ASACTUALITEMPURCHASE_ITEM_PURCHASE_PERMISSION_ID", ["ITEM_PURCHASE_PERMISSION_ID"])
@Entity()
export class ASACTUALITEMPURCHASE {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column({ nullable: true })
    DATE: string

    @Column({ nullable: true })
    TRAN_NO: number

    @ManyToOne(() => TRNPMSPROPOSAL, (ItemPurTranNo) => ItemPurTranNo.ItemPurTranNo, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    ItemPurTranNo: TRNPMSPROPOSAL[];

    @Column({ nullable: true })
    ITEM_PURCHASE_PERMISSION_ID: number

    @ManyToOne(() => REQUESTITEMPURCHASEPERMISSION, (ItemPermission) => ItemPermission.ItemPermission, {
        cascade: true
    })
    @JoinColumn({ name: "ITEM_PURCHASE_PERMISSION_ID" })
    ItemPermission: REQUESTITEMPURCHASEPERMISSION[];

    @Column({ nullable: true })
    ITEM_TYPE: string

    @Column({ nullable: true })
    ITEM_HEAD_CODE: number

    @ManyToOne(() => MSTPROJECTITEMHEAD, (itemheadCode) => itemheadCode.itemheadCode, {
        cascade: true
    })
    @JoinColumn({ name: "ITEM_HEAD_CODE" })
    itemheadCode: MSTPROJECTITEMHEAD[];

    @Column({ nullable: true })
    ITEM_SUB_HEAD_CODE: number

    @Column({ nullable: true })
    ITEM_SELECT_MODE_PURCHASE: number

    @Column({ nullable: true })
    ITEM_SELECT_MODE_PURCHASE_NAME: string

    @ManyToOne(() => MSTPURCHASEMODES, (asitemPurMode) => asitemPurMode.asitemPurMode, {
        cascade: true
    })
    @JoinColumn({ name: "ITEM_SELECT_MODE_PURCHASE" })
    asitemPurMode: MSTPURCHASEMODES[];

    @ManyToOne(() => MSTPROJECTITEMSUBHEAD, (itemsubheadCode) => itemsubheadCode.itemsubheadCode, {
        cascade: true
    })
    @JoinColumn({ name: "ITEM_SUB_HEAD_CODE" })
    itemsubheadCode: MSTPROJECTITEMSUBHEAD[];

    @Column({ nullable: true })
    ITEM_HEAD_NAME: string

    @Column({ nullable: true })
    ITEM_SUB_HEAD_NAME: string

    @Column({ nullable: true })
    ITEM_QTY: number

    @Column({ nullable: true })
    ITEM_COST: string

    @Column({ nullable: true })
    COMMENT: string

    @Column({ nullable: true })
    IS_APPROVED_FINANCE: number

    @Column({ nullable: true })
    STATUS_DATE: Date

    @Column({ nullable: true })
    USER_CODE: number

    @Column({ nullable: true })
    FINANCE_USER_COMMENT: string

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

    @Column({ nullable: true, default: 0})
    HOD_APPROVAL: number

    @Column({ nullable: true })
    HOD_APPROVAL_DATE: Date

    @Column({ nullable: true })
    HOD_COMMENT: string

    @Column({ nullable: true })
    SYS_DATE: Date

    @Column({ nullable: true })
    USER_NAME: string

    // NEW: project year (1 or 2) of this record; null = year 1 (records made before two-year handling)
    @Column({ nullable: true })
    PROJECT_YEAR: number


    @OneToMany(() => ASACTUALITEMPURCHASEATTACH, itemPurAttach => itemPurAttach.itemPurAttach, {
        cascade: ["insert", "update"]
    })
    itemPurAttach: ASACTUALITEMPURCHASEATTACH[];


}
