import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { SANCTIONAMOUNT } from "./SANCTIONAMOUNT.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";

@Entity()
export class MSTSCHEME {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column({ nullable: true })
    NAME: string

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

    @OneToMany(() => TRNPMSPROPOSAL, proposal => proposal.scheme, {
        cascade: ["insert", "update"]
    })
    proposal: TRNPMSPROPOSAL[];

    @OneToMany(() => SANCTIONAMOUNT, schemecode => schemecode.schemecode, {
        cascade: ["insert", "update"]
    })
    schemecode: SANCTIONAMOUNT[];
}