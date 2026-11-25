// import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
// import { MSTTRANTYPE } from "./MSTTRANTYPE.entity";
// import { PAGEDOCMAPPING } from "./PAGEDOCMAPPING.entity";
// import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";

// @Entity()
// export class MSTTRANSUBTYPE {
//     @PrimaryGeneratedColumn()
//     CODE: number

//     @Column()
//     TRAN_TYPE_ID: number
//     @ManyToOne(() => MSTTRANTYPE, (tranType) => tranType.tranSubType, {
//         cascade: true
//     })
//     @JoinColumn({ name: "TRAN_TYPE_ID" })
//     tranType: MSTTRANTYPE[];

//     @Column()
//     TRAN_SUB_TYPE: number

//     @CreateDateColumn({ nullable: true })
//     SYSADD_DATETIME: Date

//     @Column({ nullable: true })
//     SYSADD_LOGIN: string

//     @UpdateDateColumn({ nullable: true })
//     SYSCHNG_DATETIME: Date

//     @Column({ nullable: true })
//     SYSCHNG_LOGIN: string

//     @CreateDateColumn({ nullable: true })
//     SYSAPR_DATETIME: Date

//     @Column({ nullable: true })
//     SYSAPR_LOGIN: string

//     @Column({ nullable: true })
//     SYSCHNG_REMARK: string

//     @Column()
//     STATUS_CODE: number

//     @CreateDateColumn({ nullable: true })
//     SYS_DATE: Date

//     @Column({ nullable: true })
//     USER_NAME: string

//     // @OneToMany(() => TRNPMSPROPOSAL, proposal => proposal.tranSubType, {
//     //     cascade: ["insert", "update"]
//     // })
//     // proposal: TRNPMSPROPOSAL[];
    

// }