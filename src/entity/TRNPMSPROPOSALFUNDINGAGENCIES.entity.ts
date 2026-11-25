import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryColumn, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { MSTFUNDINGAGENCY } from "./MSTFUNDINGAGENCY.entity";
import { MSTTRANTYPE } from "./MSTTRANTYPE.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";
import { TRNPMSPROPOSALFUNDINGAGENCIESATTACH } from "./TRNPMSPROPOSALFUNDINGAGENCIESATTACH.entity";

@Index("IDX_TRNPMSPROPOSALFUNDINGAGENCIES_EMP_CODE", ["EMP_CODE"])
@Entity()
export class TRNPMSPROPOSALFUNDINGAGENCIES {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    TRAN_TYPE: number

    @Column()
    YEAR: number;


    @ManyToOne(() => MSTTRANTYPE, (fundingAgencyTranType) => fundingAgencyTranType.fundingAgencyTranType, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_TYPE" })
    fundingAgencyTranType: MSTTRANTYPE[];

    @PrimaryColumn()
    TRAN_NO: number

    @ManyToOne(() => TRNPMSPROPOSAL, (fundingAgency) => fundingAgency.fundingAgency, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    fundingAgency: TRNPMSPROPOSAL[];

    @Column()
    FUNDING_AGENCY_CODE: number

    @ManyToOne(() => MSTFUNDINGAGENCY, (fundingAgencyCode) => fundingAgencyCode.fundingAgencyCode, {
        cascade: true
    })
    @JoinColumn({ name: "FUNDING_AGENCY_CODE" })
    fundingAgencyCode: MSTFUNDINGAGENCY[];

    @Column({ nullable: true })
    EMP_CODE: number

    @Column({ nullable: true })
    SANCTION_LETTER_ATTACHMENT: string

    @Column()
    OUTWARD_NUMBER: number

    @Column()
    DATE: string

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