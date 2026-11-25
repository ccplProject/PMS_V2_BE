
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { MSTDOCTYPE } from "./MSTDOCTYPE.entity";
import { TRAVELPLANAME } from "./NAMETRAVELPLAN.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";

@Entity()
export class TRNPMSPROPOSALTABLETRAVELATTACH {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    TRAVELID: number
    @ManyToOne(() => TRAVELPLANAME, (tabletravelattach) => tabletravelattach.tabletravelattach, {
        cascade: true
    })
    @JoinColumn({ name: "TRAVELID" })
    tabletravelattach: TRAVELPLANAME[];

    
    @Column()
    DOC_CODE: number
    @ManyToOne(() => MSTDOCTYPE, (tabletravelAttachDoc) => tabletravelAttachDoc.tabletravelAttachDoc, {
        cascade: true
    })
    @JoinColumn({ name: "DOC_CODE" })
    tabletravelAttachDoc: MSTDOCTYPE[];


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

    @Column({ nullable: true})
    SYSCHNG_REMARK: string

    @Column()
    STATUS_CODE: number

    @CreateDateColumn({ nullable: true })
    SYS_DATE: Date

    @Column({ nullable: true })
    USER_NAME: string


}