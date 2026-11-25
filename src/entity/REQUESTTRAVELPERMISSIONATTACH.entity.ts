import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { MSTDOCTYPE } from "./MSTDOCTYPE.entity";
import { MSTFUNDINGAGENCY } from "./MSTFUNDINGAGENCY.entity";
import { MSTTRANTYPE } from "./MSTTRANTYPE.entity";
import { REQUESTTRAVELPERMISSION } from "./REQUESTTRAVELPERMISSION.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";
import { TRNPMSPROPOSALFUNDINGAGENCIESATTACH } from "./TRNPMSPROPOSALFUNDINGAGENCIESATTACH.entity";

@Index("IDX_REQUESTTRAVELPERMISSIONATTACH_TRAN_NO", ["TRAN_NO"])
@Index("IDX_REQUESTTRAVELPERMISSIONATTACH_TRAVEL_CODE", ["TRAVEL_CODE"])
@Entity()
export class REQUESTTRAVELPERMISSIONATTACH {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    TRAN_NO: number

    @ManyToOne(() => TRNPMSPROPOSAL, (travelAttachTran) => travelAttachTran.travelAttachTran, {
        cascade: true
    })
    @JoinColumn({ name: "TRAN_NO" })
    travelAttachTran: TRNPMSPROPOSAL[];

    @Column()
    TRAVEL_CODE: number
    @ManyToOne(() => REQUESTTRAVELPERMISSION, (travelAttach) => travelAttach.travelAttach, {
        cascade: true
    })
    @JoinColumn({ name: "TRAVEL_CODE" })
    travelAttach: REQUESTTRAVELPERMISSION[];


    @Column({ nullable: true })
    DOC_CODE: number

    @ManyToOne(() => MSTDOCTYPE, (travelDoc) => travelDoc.travelDoc, {
        cascade: true
    })
    @JoinColumn({ name: "DOC_CODE" })
    travelDoc: MSTDOCTYPE[];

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