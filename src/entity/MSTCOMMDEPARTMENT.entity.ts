import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { MSTCOMMEMPLOYEE } from "./MSTCOMMEMPLOYEE.entity";
import { SANCTIONAMOUNT } from "./SANCTIONAMOUNT.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";

@Entity()
export class MSTCOMMDEPARTMENT {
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

    @OneToMany(() => MSTCOMMEMPLOYEE, employee => employee.department, {
        cascade: ["insert", "update"]
    })
    employee: MSTCOMMEMPLOYEE[];

    @OneToMany(() => TRNPMSPROPOSAL, proposal => proposal.department, {
        cascade: ["insert", "update"]
    })
    proposal: TRNPMSPROPOSAL[];

    @OneToMany(() => SANCTIONAMOUNT, departmentcode => departmentcode.departmentcode, {
        cascade: ["insert", "update"]
    })
    departmentcode: SANCTIONAMOUNT[];

}