import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";


@Index("IDX_CHECKCHANNELPRIORITY_TRAN_NO", ["TRAN_NO"])
@Index("IDX_CHECKCHANNELPRIORITY_TRAVEL_CODE", ["TRAVEL_CODE"])
@Entity()
export class CHECKCHANNELPRIORITY {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column({nullable:true})
    TRAN_TYPE_CODE: number

    @Column({nullable:true})
    TRAN_NO: number

    @Column({nullable:true})
    ITEM_CODE: number

    @Column({nullable:true})
    TRAVEL_CODE: number

    @Column({nullable:true})
    APPROVED_LAST_PRIORITY: number

    @Column({nullable:true})
    DOC_ID: number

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
