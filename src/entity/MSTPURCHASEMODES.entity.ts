import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { ASACTUALITEMPURCHASE } from "./ASACTUALITEMPURCHASE.entity";
import { REQUESTITEMPURCHASEPERMISSION } from "./REQUESTITEMPURCHASEPERMISSION.entity";

@Entity()
export class MSTPURCHASEMODES {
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

    @OneToMany(() => REQUESTITEMPURCHASEPERMISSION, itemPurMode => itemPurMode.itemPurMode, {
        cascade: ["insert", "update"]
    })
    itemPurMode: REQUESTITEMPURCHASEPERMISSION[];

    @OneToMany(() => ASACTUALITEMPURCHASE, asitemPurMode => asitemPurMode.asitemPurMode, {
        cascade: ["insert", "update"]
    })
    asitemPurMode: ASACTUALITEMPURCHASE[];
}