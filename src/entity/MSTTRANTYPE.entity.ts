import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { MSTDOCUMENT_FLOW_MASTER } from "./MSTDOCUMENT_FLOW_MASTER.entity";
// import { MSTTRANSUBTYPE } from "./MSTTRANSUBTYPE.entity";
import { PAGEDOCMAPPING } from "./PAGEDOCMAPPING.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";
import { TRNPMSPROPOSALFUNDINGAGENCIES } from "./TRNPMSPROPOSALFUNDINGAGENCIES.entity";

@Entity()
export class MSTTRANTYPE {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column({ nullable: true })
    TRAN_TYPE: string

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

    // @OneToMany(() => MSTTRANSUBTYPE, tranSubType => tranSubType.tranType, {
    //     cascade: ["insert", "update"]
    // })
    // tranSubType: MSTTRANSUBTYPE[];

    @OneToMany(() => TRNPMSPROPOSAL, proposal => proposal.tranType, {
        cascade: ["insert", "update"]
    })
    proposal: TRNPMSPROPOSAL[];

    @OneToMany(() => PAGEDOCMAPPING, paDocMapping => paDocMapping.tranType, {
        cascade: ["insert", "update"]
    })
    paDocMapping: PAGEDOCMAPPING[];

    @OneToMany(() => MSTDOCUMENT_FLOW_MASTER, mstDocFlowMaster => mstDocFlowMaster.mstDocFlowMaster, {
        cascade: ["insert", "update"]
    })
    mstDocFlowMaster: MSTDOCUMENT_FLOW_MASTER[];

    @OneToMany(() => TRNPMSPROPOSALFUNDINGAGENCIES, fundingAgencyTranType => fundingAgencyTranType.fundingAgencyTranType, {
        cascade: ["insert", "update"]
    })
    fundingAgencyTranType: TRNPMSPROPOSALFUNDINGAGENCIES[];
}