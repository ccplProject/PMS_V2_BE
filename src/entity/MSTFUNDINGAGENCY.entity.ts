import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { MSTCOMMEMPLOYEE } from "./MSTCOMMEMPLOYEE.entity";
import { SANCTIONAMOUNT } from "./SANCTIONAMOUNT.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";
import { TRNPMSPROPOSALFUNDINGAGENCIES } from "./TRNPMSPROPOSALFUNDINGAGENCIES.entity";

@Entity()
export class MSTFUNDINGAGENCY {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column({ nullable: true })
    NAME: string

    @Column({ nullable: true })
    TABLE_CODE: number
    @ManyToOne(() => MSTCOMMEMPLOYEE, (table) => table.table, {
        cascade: true
    })
    @JoinColumn({ name: "TABLE_CODE" })
    table: MSTCOMMEMPLOYEE[];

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

    @OneToMany(() => TRNPMSPROPOSAL, proposal => proposal.funAjency, {
        cascade: ["insert", "update"]
    })
    proposal: TRNPMSPROPOSAL[];

    @OneToMany(() => TRNPMSPROPOSALFUNDINGAGENCIES, fundingAgencyCode => fundingAgencyCode.fundingAgencyCode, {
        cascade: ["insert", "update"]
    })
    fundingAgencyCode: TRNPMSPROPOSALFUNDINGAGENCIES[];

    @OneToMany(() => SANCTIONAMOUNT, agency => agency.agency, {
        cascade: ["insert", "update"]
    })
    agency: SANCTIONAMOUNT[];
}