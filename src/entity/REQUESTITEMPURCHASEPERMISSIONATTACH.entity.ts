import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { MSTDOCTYPE } from "./MSTDOCTYPE.entity";
import { REQUESTITEMPURCHASEPERMISSION } from "./REQUESTITEMPURCHASEPERMISSION.entity";

@Index("IDX_REQUESTITEMPURCHASEPERMISSIONATTACH_REQ_ITEM_CODE", ["REQ_ITEM_CODE"])
@Entity()
export class REQUESTITEMPURCHASEPERMISSIONATTACH {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    REQ_ITEM_CODE: number

    @ManyToOne(() => REQUESTITEMPURCHASEPERMISSION, (itemAttachTran) => itemAttachTran.itemAttachTran, {
        cascade: true
    })
    @JoinColumn({ name: "REQ_ITEM_CODE" })
    itemAttachTran: REQUESTITEMPURCHASEPERMISSION[];




    @Column({ nullable: true })
    DOC_CODE: number

    @ManyToOne(() => MSTDOCTYPE, (itemDoc) => itemDoc.itemDoc, {
        cascade: true
    })
    @JoinColumn({ name: "DOC_CODE" })
    itemDoc: MSTDOCTYPE[];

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
