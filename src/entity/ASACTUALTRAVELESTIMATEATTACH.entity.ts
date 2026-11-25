import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { ASACTUALTRAVELESTIMATE } from "./ASACTUALTRAVELESTIMATE.entity";
import { MSTDOCTYPE } from "./MSTDOCTYPE.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";

@Index("IDX_ASACTUALTRAVELESTIMATEATTACH_TRAN_NO", ["TRAN_NO"])
@Entity()
export class ASACTUALTRAVELESTIMATEATTACH {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    TRAN_NO: number

    @ManyToOne(() => TRNPMSPROPOSAL, (estTravelAttach) => estTravelAttach.estTravelAttach, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    estTravelAttach: TRNPMSPROPOSAL[];


    @Column({ nullable: true })
    DOC_CODE: number

    @ManyToOne(() => MSTDOCTYPE, (esttravelDoc) => esttravelDoc.esttravelDoc, {
        cascade: true
    })
    @JoinColumn({ name: "DOC_CODE" })
    esttravelDoc: MSTDOCTYPE[];

    @Column({ nullable: true })
    ATTACH_PATH: string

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