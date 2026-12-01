import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { ASACTUALTRAVELESTIMATEATTACH } from "./ASACTUALTRAVELESTIMATEATTACH.entity";
import { MSTTRAVELMODES } from "./MSTTRAVELMODES.entity";
import { TRAVELPLANAME } from "./NAMETRAVELPLAN.entity";
import { REQUESTTRAVELPERMISSION } from "./REQUESTTRAVELPERMISSION.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";

@Index("IDX_ASACTUALTRAVELESTIMATE_TRAN_NO", ["TRAN_NO"])
@Index("IDX_ASACTUALTRAVELESTIMATE_TRAVEL_PERMISSION_ID", ["TRAVEL_PERMISSION_ID"])
@Entity()
export class ASACTUALTRAVELESTIMATE {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column({ nullable: true })
    DATE: string

    @Column()
    TRAN_NO: number

    @ManyToOne(() => TRNPMSPROPOSAL, (estTravelTranNo) => estTravelTranNo.estTravelTranNo, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    estTravelTranNo: TRNPMSPROPOSAL[];

    @Column({ nullable: true })
    TRAVEL_PERMISSION_ID: number

    @ManyToOne(() => TRAVELPLANAME, (travelPermission) => travelPermission.travelPermission, {
        cascade: true
    })
    @JoinColumn({ name: "TRAVEL_PERMISSION_ID" })
    travelPermission: TRAVELPLANAME[];

    @Column({ nullable: true })
    TRAVEL_FROM: string

    @Column({ nullable: true })
    TRAVEL_TO: string

    @Column({ nullable: true })
    TRAVEL_MODE_ID: number

    @Column({ nullable: true })
    TRAVEL_MODE_NAME: string

    @ManyToOne(() => MSTTRAVELMODES, (esttravelMode) => esttravelMode.esttravelMode, {
        cascade: true
    })
    @JoinColumn({ name: "TRAVEL_MODE_ID" })
    esttravelMode: MSTTRAVELMODES[];

    @Column({ nullable: true })
    ACTUAL_EXPENDITURE: string

    @Column({ nullable: true })
    TRAVEL_START_DATE: string

    @Column({ nullable: true })
    TRAVEL_END_DATE: string

    @Column({ nullable: true })
    COMMENT: string

    @Column({ nullable: true })
    IS_APPROVED_FINANCE: number

    @Column({ nullable: true })
    STATUS_DATE: Date

    @Column({ nullable: true })
    USER_CODE: number

    @Column({ nullable: true })
    HOD_APPROVAL: number

    @Column({ nullable: true })
    HOD_APPROVAL_DATE: Date

    @Column({ nullable: true })
    HOD_COMMENT: string

    @Column({ nullable: true })
    FINANCE_USER_COMMENT: string

    @Column({ nullable: true })
    ITEM_TYPE: string

    @Column({ nullable: true })
    ITEM_HEAD_CODE: number

    @Column({ nullable: true })
    ITEM_SUB_HEAD_CODE: number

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


    // @OneToMany(() => ASACTUALTRAVELESTIMATEATTACH, estTravelAttach => estTravelAttach.estTravelAttach, {
    //     cascade: ["insert", "update"]
    // })
    // estTravelAttach: ASACTUALTRAVELESTIMATEATTACH[];


}
