import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { ASACTUALITEMPURCHASEATTACH } from "./ASACTUALITEMPURCHASEATTACH.entity";
import { ASACTUALTRAVELESTIMATEATTACH } from "./ASACTUALTRAVELESTIMATEATTACH.entity";
import { MSTCOMMDEPARTMENT } from "./MSTCOMMDEPARTMENT.entity";
import { MSTCOMMEMPLOYEE } from "./MSTCOMMEMPLOYEE.entity";
import { MSTFUNDINGAGENCY } from "./MSTFUNDINGAGENCY.entity";
import { MSTPROJECTITEMHEAD } from "./MSTPROJECTITEMHEAD.entity"
import { MSTPROJECTITEMSUBHEAD } from "./MSTPROJECTITEMSUBHEAD.entity"
import { MSTPURCHASEMODES } from "./MSTPURCHASEMODES.entity";
import { MSTSCHEME } from "./MSTSCHEME.entity";
import { MSTTRAVELMODES } from "./MSTTRAVELMODES.entity";
import { REQUESTITEMPURCHASEPERMISSION } from "./REQUESTITEMPURCHASEPERMISSION.entity"
import { REQUESTTRAVELPERMISSION } from "./REQUESTTRAVELPERMISSION.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";

@Index("IDX_SANCTIONAMOUNT_TRAN_NO", ["TRAN_NO"])
@Index("IDX_SANCTIONAMOUNT_EMP_CODE", ["EMP_CODE"])
@Entity()
export class SANCTIONAMOUNT {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    PROJECT_YEAR: number

    @Column({ nullable: true })
    TRAN_NO: number

    @ManyToOne(() => TRNPMSPROPOSAL, (sancamount) => sancamount.sancamount, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    sancamount: TRNPMSPROPOSAL[];

    @Column({ nullable: true })
    FUNDING_AGENCY_CODE: number

    @ManyToOne(() => MSTFUNDINGAGENCY, (agency) => agency.agency, {
        cascade: true
    })
    @JoinColumn({ name: "FUNDING_AGENCY_CODE" })
    agency: MSTFUNDINGAGENCY[];

    @Column({ nullable: true })
    SCHEME_CODE: number

    @ManyToOne(() => MSTSCHEME, (schemecode) => schemecode.schemecode, {
        cascade: true
    })
    @JoinColumn({ name: "SCHEME_CODE" })
    schemecode: MSTSCHEME[];

    @Column({ nullable: true })
    DEPARTMENT_CODE: number

    @ManyToOne(() => MSTCOMMDEPARTMENT, (departmentcode) => departmentcode.departmentcode, {
        cascade: true
    })
    @JoinColumn({ name: "DEPARTMENT_CODE" })
    departmentcode: MSTCOMMDEPARTMENT[];

    @Column({ nullable: true })
    EMP_CODE: number

    @ManyToOne(() => MSTCOMMEMPLOYEE, (employeecode) => employeecode.employeecode, {
        cascade: true
    })
    @JoinColumn({ name: "EMP_CODE" })
    employeecode: MSTCOMMEMPLOYEE[];

    @Column({ nullable: true })
    YEAR: string

    @Column({ nullable: true })
    SANCTION_YEAR_AMOUNT: string

    @Column({ nullable: true })
    TOTAL_SANCTION_AMT: string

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
