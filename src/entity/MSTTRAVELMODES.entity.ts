import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { ASACTUALTRAVELESTIMATE } from "./ASACTUALTRAVELESTIMATE.entity";
import { REQUESTTRAVELPERMISSION } from "./REQUESTTRAVELPERMISSION.entity";

@Entity()
export class MSTTRAVELMODES {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column({ nullable: true })
    NAME: string

    @Column({ nullable: true })
    SUBNAME: string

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

    // @OneToMany(() => REQUESTTRAVELPERMISSION, travelMode => travelMode.travelMode, {
    //     cascade: ["insert", "update"]
    // })
    // travelMode: REQUESTTRAVELPERMISSION[];

    @OneToMany(() => ASACTUALTRAVELESTIMATE, esttravelMode => esttravelMode.esttravelMode, {
        cascade: ["insert", "update"]
    })
    esttravelMode: ASACTUALTRAVELESTIMATE[];
}