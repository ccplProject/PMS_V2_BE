import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { ASACTUALTRAVELESTIMATE } from "./ASACTUALTRAVELESTIMATE.entity";
import { PROGRESSREPORTFINALATTACH } from "./PROGRESSREPORTFINALATTACH.entity";
import { REQUESTTRAVELPERMISSION } from "./REQUESTTRAVELPERMISSION.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity"
import { TRNPMSPROPOSALTABLETRAVELATTACH } from "./TRNPMSPROPOSALTABLETRAVELATTACH.entity";
import { TRNTRAVELPERMISSIONCHANNEL } from "./TRNTRAVELPERMISSIONCHANNEL.entity";

@Index("IDX_TRAVELPLANAME_TRAN_NO", ["TRAN_NO"])
@Index("IDX_TRAVELPLANAME_EMP_CODE", ["EMP_CODE"])
@Entity()
export class TRAVELPLANAME {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    TRAN_NO: number
    @ManyToOne(() => TRNPMSPROPOSAL, (travelNameTran) => travelNameTran.travelNameTran, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    travelNameTran: TRNPMSPROPOSAL[];

    @Column()
    EMP_CODE: number

    @Column({ nullable: true })
    TRAVEL_PLAN_NAME: string

    @Column({ nullable: true })
    CHANNEL_APPROVAL_ALLOCATION: number

    @Column({ nullable: true })
    CHANNEL_APPROVAL_ALLOCATION_DATE: Date

    @Column({ nullable: true })
    DEPT_COMMENT: string

    @Column({ nullable: true })
    HOD_APPROVAL: number

    @Column({ nullable: true })
    HOD_APPROVAL_DATE: Date

    @Column({ nullable: true })
    HOD_COMMENT: string

    @Column({ nullable: true })
    TABLE_COMMENT: string

    @Column({ nullable: true })
    TABLE_NAME: string

    @Column({ nullable: true })
    DEPARTMENT_TABLE_ALLOCATION_STATUS: number

    @Column({ nullable: true })
    DEPARTMENT_TABLE_ALLOCATION_DATE: Date

    @Column({ nullable: true })
    DEPARTMENT_ALLOCATED_TABLE: string

    @Column({ nullable: true })
    USER_NAME: string

    // NEW: project year (1 or 2) of this record; null = year 1 (records made before two-year handling)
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
    USER_CODE: number

    @OneToMany(() => REQUESTTRAVELPERMISSION, travelName => travelName.travelName, {
        cascade: ["insert", "update"]
    })
    travelName: REQUESTTRAVELPERMISSION[];

    @OneToMany(() => TRNTRAVELPERMISSIONCHANNEL, travelID => travelID.travelID, {
        cascade: ["insert", "update"]
    })
    travelID: TRNTRAVELPERMISSIONCHANNEL[];


    @OneToMany(() => ASACTUALTRAVELESTIMATE, travelPermission => travelPermission.travelPermission, {
        cascade: ["insert", "update"]
    })
    travelPermission: ASACTUALTRAVELESTIMATE[];

    @OneToMany(() => TRNPMSPROPOSALTABLETRAVELATTACH, tabletravelattach => tabletravelattach.tabletravelattach, {
        cascade: ["insert", "update"]
    })
    tabletravelattach: TRNPMSPROPOSALTABLETRAVELATTACH[];

}