import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { MSTCOMMEMPLOYEE } from "./MSTCOMMEMPLOYEE.entity";
import { MSTDOCTYPE } from "./MSTDOCTYPE.entity";
import { MSTEMPROLEMASTER } from "./MSTEMPROLEMASTER.entity";
import { MSTFELLOW } from "./MSTFELLOW.entity";
import { REQUESTTRAVELPERMISSION } from "./REQUESTTRAVELPERMISSION.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";

@Index("IDX_TRNFELLOWPERMISSIONCHANNEL_TRAN_NO", ["TRAN_NO"])
@Index("IDX_TRNFELLOWPERMISSIONCHANNEL_FELLOW_ID", ["FELLOW_ID"])
@Index("IDX_TRNFELLOWPERMISSIONCHANNEL_EMP_CODE", ["EMP_CODE"])
@Entity()
export class TRNFELLOWPERMISSIONCHANNEL {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    TRAN_NO: number

    @ManyToOne(() => TRNPMSPROPOSAL, (fellowTranNo) => fellowTranNo.fellowTranNo, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    fellowTranNo: TRNPMSPROPOSAL[];

    @Column({ nullable: true })
    FELLOW_ID: number

    @Column({ nullable: true })
    Priority: number

    @ManyToOne(() => MSTFELLOW, (mstfellowID) => mstfellowID.mstfellowID, {
        cascade: true
    })
    @JoinColumn({ name: "FELLOW_ID" })
    mstfellowID: MSTFELLOW[];

    @Column({ nullable: true })
    EMP_ROLE_NAME: string

    @Column({ nullable: true })
    CHANN_COMMENT: string

    // @ManyToOne(() => MSTEMPROLEMASTER, (fellowName) => fellowName.fellowName, {
    //     cascade: true
    // })
    // @JoinColumn({ name: "EMP_ROLE_NAME" })
    // fellowName: MSTEMPROLEMASTER[];

    @Column({ nullable: true })
    DATE: string

    @Column({ nullable: true })
    EMP_CODE: number

    @ManyToOne(() => MSTCOMMEMPLOYEE, (fellowCode) => fellowCode.fellowCode, {
        cascade: true
    })
    @JoinColumn({ name: "EMP_CODE" })
    fellowCode: MSTCOMMEMPLOYEE[];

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