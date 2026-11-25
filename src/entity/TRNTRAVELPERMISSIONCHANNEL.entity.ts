import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { MSTCOMMEMPLOYEE } from "./MSTCOMMEMPLOYEE.entity";
import { MSTDOCTYPE } from "./MSTDOCTYPE.entity";
import { MSTEMPROLEMASTER } from "./MSTEMPROLEMASTER.entity";
import { TRAVELPLANAME } from "./NAMETRAVELPLAN.entity";
import { REQUESTTRAVELPERMISSION } from "./REQUESTTRAVELPERMISSION.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";

@Index("IDX_TRNTRAVELPERMISSIONCHANNEL_TRAN_NO", ["TRAN_NO"])
@Index("IDX_TRNTRAVELPERMISSIONCHANNEL_TRAVEL_PERMISSION_ID", ["TRAVEL_PERMISSION_ID"])
@Index("IDX_TRNTRAVELPERMISSIONCHANNEL_EMP_CODE", ["EMP_CODE"])
@Entity()
export class TRNTRAVELPERMISSIONCHANNEL {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    TRAN_NO: number

    @ManyToOne(() => TRNPMSPROPOSAL, (travelTranNo) => travelTranNo.travelTranNo, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    travelTranNo: TRNPMSPROPOSAL[];

    @Column({ nullable: true })
    TRAVEL_PERMISSION_ID: number

    @ManyToOne(() => TRAVELPLANAME, (travelID) => travelID.travelID, {
        cascade: true
    })
    @JoinColumn({ name: "TRAVEL_PERMISSION_ID" })
    travelID: TRAVELPLANAME[];

    @Column({ nullable: true })
    EMP_ROLE_NAME: string

    @Column({ nullable: true })
    EMP_NAME: string

    @Column({ nullable: true })
    CHANN_COMMENT: string

    @Column({ nullable: true })
    Priority: number

    // @ManyToOne(() => MSTEMPROLEMASTER, (travelEmpName) => travelEmpName.travelEmpName, {
    //     cascade: true
    // })
    // @JoinColumn({ name: "EMP_ROLE_NAME" })
    // travelEmpName: MSTEMPROLEMASTER[];

    @Column({ nullable: true })
    DATE: string

    @Column({ nullable: true })
    EMP_CODE: number

    @ManyToOne(() => MSTCOMMEMPLOYEE, (travelEmpCode) => travelEmpCode.travelEmpCode, {
        cascade: true
    })
    @JoinColumn({ name: "EMP_CODE" })
    travelEmpCode: MSTCOMMEMPLOYEE[];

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