import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { MSTDOCTYPE } from "./MSTDOCTYPE.entity";
import { MSTEMPROLEMASTER } from "./MSTEMPROLEMASTER.entity";
import { MSTTRANTYPE } from "./MSTTRANTYPE.entity";

@Entity()
export class MSTDOCUMENT_FLOW_MASTER {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    TRAN_CODE: number
    
    @ManyToOne(() => MSTTRANTYPE, (mstDocFlowMaster) => mstDocFlowMaster.mstDocFlowMaster, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_CODE" })
    mstDocFlowMaster: MSTTRANTYPE[];

    @Column()
    ROLE_ID: number
    
    @ManyToOne(() => MSTEMPROLEMASTER, (mstDocFlowMasterRole) => mstDocFlowMasterRole.mstDocFlowMasterRole, {
        cascade: true
    })
    @JoinColumn({ name: "ROLE_ID" })
    mstDocFlowMasterRole: MSTEMPROLEMASTER[];

    @Column()
    Priority: number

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