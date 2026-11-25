import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { MSTCOMMEMPLOYEE } from "./MSTCOMMEMPLOYEE.entity";
import { MSTDOCTYPE } from "./MSTDOCTYPE.entity";
import { MSTEMPROLEMASTER } from "./MSTEMPROLEMASTER.entity";
import { REQUESTITEMPURCHASEPERMISSION } from "./REQUESTITEMPURCHASEPERMISSION.entity";
import { REQUESTTRAVELPERMISSION } from "./REQUESTTRAVELPERMISSION.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";

@Index("IDX_TRNITEMPURCHASEPERMISSIONCHANNEL_TRAN_NO", ["TRAN_NO"])
@Index("IDX_TRNITEMPURCHASEPERMISSIONCHANNEL_ITEM_PURCHASE_PERMISSION_ID", ["ITEM_PURCHASE_PERMISSION_ID"])
@Index("IDX_TRNITEMPURCHASEPERMISSIONCHANNEL_EMP_CODE", ["EMP_CODE"])
@Entity()
export class TRNITEMPURCHASEPERMISSIONCHANNEL {

    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    TRAN_NO: number

    @ManyToOne(() => TRNPMSPROPOSAL, (ItemTranNo) => ItemTranNo.ItemTranNo, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    ItemTranNo: TRNPMSPROPOSAL[];

    @Column({ nullable: true })
    Priority: number

    @Column({ nullable: true })
    ITEM_PURCHASE_PERMISSION_ID: number

    @ManyToOne(() => REQUESTITEMPURCHASEPERMISSION, (ItemID) => ItemID.ItemID, {
        cascade: true
    })
    @JoinColumn({ name: "ITEM_PURCHASE_PERMISSION_ID" })
    ItemID: REQUESTITEMPURCHASEPERMISSION[];

    @Column({ nullable: true })
    EMP_ROLE_NAME: string

    @Column({ nullable: true })
    EMP_NAME: string

    @Column({ nullable: true })
    CHANN_COMMENT: string

    // @ManyToOne(() => MSTEMPROLEMASTER, (ItemEmpName) => ItemEmpName.ItemEmpName, {
    //     cascade: true
    // })
    // @JoinColumn({ name: "EMP_ROLE_NAME" })
    // ItemEmpName: MSTEMPROLEMASTER[];

    @Column({ nullable: true })
    DATE: string

    @Column({ nullable: true })
    EMP_CODE: number

    @ManyToOne(() => MSTCOMMEMPLOYEE, (itemEmpCode) => itemEmpCode.itemEmpCode, {
        cascade: true
    })
    @JoinColumn({ name: "EMP_CODE" })
    itemEmpCode: MSTCOMMEMPLOYEE[];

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