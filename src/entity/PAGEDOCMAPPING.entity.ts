import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { MSTDOCTYPE } from "./MSTDOCTYPE.entity";
import { MSTPROJECTITEMHEAD } from "./MSTPROJECTITEMHEAD.entity";
import { MSTTRANTYPE } from "./MSTTRANTYPE.entity";
import { TRNPMSPROPOSALPROPOSEDBUDGET } from "./TRNPMSPROPOSALPROPOSEDBUDGET.entity";

@Entity()
export class PAGEDOCMAPPING {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    TRAN_TYPE: number
    @ManyToOne(() => MSTTRANTYPE, (tranType) => tranType.paDocMapping, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_TYPE" })
    tranType: MSTTRANTYPE[];

    @Column()
    DOC_CODE: number
    @ManyToOne(() => MSTDOCTYPE, (document) => document.paDocMapping, {
        cascade: true
    })
    @JoinColumn({ name: "DOC_CODE" })
    document: MSTDOCTYPE[];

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