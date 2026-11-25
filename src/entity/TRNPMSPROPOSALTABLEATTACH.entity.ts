
import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { MSTDOCTYPE } from "./MSTDOCTYPE.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";

@Index("IDX_TRNPMSPROPOSALTABLEATTACH_TRAN_NO", ["TRAN_NO"])
@Entity()
export class TRNPMSPROPOSALTABLEATTACH {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    TRAN_NO: number
    @ManyToOne(() => TRNPMSPROPOSAL, (tableattach) => tableattach.tableattach, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    tableattach: TRNPMSPROPOSAL[];

    
    @Column()
    DOC_CODE: number
    @ManyToOne(() => MSTDOCTYPE, (tableAttachDoc) => tableAttachDoc.tableAttachDoc, {
        cascade: true
    })
    @JoinColumn({ name: "DOC_CODE" })
    tableAttachDoc: MSTDOCTYPE[];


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