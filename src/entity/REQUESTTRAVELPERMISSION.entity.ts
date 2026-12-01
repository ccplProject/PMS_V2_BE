import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { ASACTUALTRAVELESTIMATE } from "./ASACTUALTRAVELESTIMATE.entity";
import { MSTTRAVELMODES } from "./MSTTRAVELMODES.entity";
import { TRAVELPLANAME } from "./NAMETRAVELPLAN.entity";
import { REQUESTTRAVELPERMISSIONATTACH } from "./REQUESTTRAVELPERMISSIONATTACH.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";
import { TRNTRAVELPERMISSIONCHANNEL } from "./TRNTRAVELPERMISSIONCHANNEL.entity";

@Index("IDX_REQUESTTRAVELPERMISSION_EMP_CODE", ["EMP_CODE"])
@Index("IDX_REQUESTTRAVELPERMISSION_TRAN_NO", ["TRAN_NO"])
@Index("IDX_REQUESTTRAVELPERMISSION_TRAVEL_NAME_CODE", ["TRAVEL_NAME_CODE"])
@Entity()
export class REQUESTTRAVELPERMISSION {

    @PrimaryGeneratedColumn()
    CODE: number

    @Column({ nullable: true })
    EMP_CODE: number

    @Column()
    TRAN_NO: number

    @ManyToOne(() => TRNPMSPROPOSAL, (travelTran) => travelTran.travelTran, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    travelTran: TRNPMSPROPOSAL[];

    @Column({ nullable: true })
    TRAVEL_NAME_CODE: number
    @ManyToOne(() => TRAVELPLANAME, (travelName) => travelName.travelName, {
        cascade: true
    })
    @JoinColumn({ name: "TRAVEL_NAME_CODE" })
    travelName: TRAVELPLANAME[];

    @Column({ nullable: true })
    TRAVEL_MODE_NAME: string

    @Column({ nullable: true })
    TRAVEL_FROM: string

    @Column({ nullable: true })
    TRAVEL_PLAN_NAME: string

    @Column({ nullable: true })
    TRAVEL_TO: string

    @Column({ nullable: true })
    TRAVEL_MODE_ID: string

    // @ManyToOne(() => MSTTRAVELMODES, (travelMode) => travelMode.travelMode, {
    //     cascade: true
    // })
    // @JoinColumn({ name: "TRAVEL_MODE_ID" })
    // travelMode: MSTTRAVELMODES[];

    @Column({ nullable: true })
    APPROX_EXPENDITURE: string

    @Column({ nullable: true })
    TRAVEL_START_DATE: string

    @Column({ nullable: true })
    TRAVEL_END_DATE: string

    @Column({ nullable: true })
    COMMENT: string

    @Column({ nullable: true })
    USER_CODE: number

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


    @OneToMany(() => REQUESTTRAVELPERMISSIONATTACH, travelAttach => travelAttach.travelAttach, {
        cascade: ["insert", "update"]
    })
    travelAttach: REQUESTTRAVELPERMISSIONATTACH[];

    // @OneToMany(() => TRNTRAVELPERMISSIONCHANNEL, travelID => travelID.travelID, {
    //     cascade: ["insert", "update"]
    // })
    // travelID: TRNTRAVELPERMISSIONCHANNEL[];

    // @OneToMany(() => ASACTUALTRAVELESTIMATE, travelPermission => travelPermission.travelPermission, {
    //     cascade: ["insert", "update"]
    // })
    // travelPermission: ASACTUALTRAVELESTIMATE[];

}