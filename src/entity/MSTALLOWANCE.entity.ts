import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { FELLOWPAYMENTALLOWANCE } from "./FELLOWPAYMENTALLOWANCE.entity";
import { MSTFELLOWI } from "./MSTFELLOWI.entity";
import { MSTFELLOW_ALLOWANCE } from "./MSTFELLOW_ALLOWANCE.entity";

@Entity()
export class MSTALLOWANCE {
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

    @Column()
    STATUS_CODE: number

    @CreateDateColumn({ nullable: true })
    SYS_DATE: Date

    @Column({ nullable: true })
    USER_NAME: string

    @OneToMany(() => MSTFELLOW_ALLOWANCE, fellowallowance => fellowallowance.allowance, {
        cascade: ["insert", "update"]
    })
    fellowallowance: MSTFELLOW_ALLOWANCE[];

    
    @OneToMany(() => MSTFELLOWI, fellowIallowance => fellowIallowance.fellowIallowance, {
        cascade: ["insert", "update"]
    })
    fellowIallowance: MSTFELLOWI[];

    @OneToMany(() => FELLOWPAYMENTALLOWANCE, FellowPayAllow => FellowPayAllow.FellowPayAllow, {
        cascade: ["insert", "update"]
    })
    FellowPayAllow: FELLOWPAYMENTALLOWANCE[];
}