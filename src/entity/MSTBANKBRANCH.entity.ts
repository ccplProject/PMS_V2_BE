import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { MSTBANK } from "./MSTBANK.entity";
import { TRNPMSPROPOSALBUDGETHEADI } from "./TRNPMSPROPOSALBUDGETHEADI.entity";

@Entity()
export class MSTBANKBRANCH {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column({ nullable: true })
    BANK_CODE: number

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


}