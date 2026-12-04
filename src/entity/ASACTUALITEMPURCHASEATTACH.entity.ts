import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { ASACTUALITEMPURCHASE } from "./ASACTUALITEMPURCHASE.entity";
import { MSTDOCTYPE } from "./MSTDOCTYPE.entity";

@Index("IDX_ASACTUALITEMPURCHASEATTACH_TRAN_NO", ["TRAN_NO"])
@Entity()
export class ASACTUALITEMPURCHASEATTACH {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    TRAN_NO: number

    // OLD: @ManyToOne(() => ASACTUALITEMPURCHASE, ...) @JoinColumn({ name: "TRAN_NO" }) itemPurAttach
    // NEW: removed. That relation made TRAN_NO a foreign key to asactualitempurchase.CODE, but TRAN_NO stores the PROJECT number
    // (proposal TRAN_NO). Saving an actual-purchase bill with a document therefore failed (FK violation) for every project whose number
    // was not also the CODE of some actual purchase row. TRAN_NO stays a plain column (same values, same readers).


    @Column({ nullable: true })
    DOC_CODE: number

    @ManyToOne(() => MSTDOCTYPE, (itemPurDoc) => itemPurDoc.itemPurDoc, {
        cascade: true
    })
    @JoinColumn({ name: "DOC_CODE" })
    itemPurDoc: MSTDOCTYPE[];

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