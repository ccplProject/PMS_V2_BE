import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";

@Index("IDX_TRNPMSPROPOSALCHANNEL_TRAN_NO", ["TRAN_NO"])
@Index("IDX_TRNPMSPROPOSALCHANNEL_EMP_CODE", ["EMP_CODE"])
@Entity()
export class TRNPMSPROPOSALCHANNEL {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    TRAN_NO: number
    @ManyToOne(() => TRNPMSPROPOSAL, (channel) => channel.channel, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    channel: TRNPMSPROPOSAL[];

    @Column()
    EMP_CODE: number

    @Column({ nullable: true })
    EMP_ROLE_NAME: string

    @Column({ nullable: true })
    EMP_NAME: string

    @Column({ nullable: true })
    CHANN_COMMENT: string

    @Column({ nullable: true })
    DATE: string


    @Column({ nullable: true })
    Priority: number

    @Column({ nullable: true })
    ATTACHMENT: string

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