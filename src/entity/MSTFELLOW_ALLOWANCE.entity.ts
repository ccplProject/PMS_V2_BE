import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { FELLOWPAYMENTALLOWANCE } from "./FELLOWPAYMENTALLOWANCE.entity";
import { MSTALLOWANCE } from "./MSTALLOWANCE.entity";
import { MSTFELLOW } from "./MSTFELLOW.entity";

@Index("IDX_MSTFELLOW_ALLOWANCE_FELLOW_ID", ["FELLOW_ID"])
@Entity()
export class MSTFELLOW_ALLOWANCE {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    FELLOW_ID: number
    @ManyToOne(() => MSTFELLOW, (fellow) => fellow.fellowallowance, {
        cascade: true
    })
    @JoinColumn({ name: "FELLOW_ID" })
    fellow: MSTFELLOW[];

    @Column()
    ALLOWANCE_ID: number
    @ManyToOne(() => MSTALLOWANCE, (allowance) => allowance.fellowallowance, {
        cascade: true
    })
    @JoinColumn({ name: "ALLOWANCE_ID" })
    allowance: MSTALLOWANCE[];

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

    @OneToMany(() => FELLOWPAYMENTALLOWANCE, FellowPayAllow => FellowPayAllow.FellowPayAllow, {
        cascade: ["insert", "update"]
    })
    FellowPayAllow: FELLOWPAYMENTALLOWANCE[];
}