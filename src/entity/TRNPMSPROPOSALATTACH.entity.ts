import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { MSTDOCTYPE } from "./MSTDOCTYPE.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";

@Index("IDX_TRNPMSPROPOSALATTACH_TRAN_NO", ["TRAN_NO"])
@Entity()
export class TRNPMSPROPOSALATTACH {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    TRAN_NO: number
    @ManyToOne(() => TRNPMSPROPOSAL, (proposal) => proposal.proposalAttachment, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    proposal: TRNPMSPROPOSAL[];


    @Column()
    DOC_CODE: number
    @ManyToOne(() => MSTDOCTYPE, (document) => document.proposalAttachment, {
        cascade: true
    })
    @JoinColumn({ name: "DOC_CODE" })
    document: MSTDOCTYPE[];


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