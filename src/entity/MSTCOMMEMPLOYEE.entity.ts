import { ROLE_DEFINE } from "src/utility/user-defination/entity/role-define.entity";
import { Index, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { EMAILMASTER } from "./EMAIL.entity";
import { MSTCOMMDEPARTMENT } from "./MSTCOMMDEPARTMENT.entity";
import { MSTEMPROLEDEFINE } from "./MSTEMPROLEDEFINE.entity";
import { MSTEMPROLEMASTER } from "./MSTEMPROLEMASTER.entity";
import { MSTFUNDINGAGENCY } from "./MSTFUNDINGAGENCY.entity";
import { SANCTIONAMOUNT } from "./SANCTIONAMOUNT.entity";
import { TRNFELLOWPERMISSIONCHANNEL } from "./TRNFELLOWPERMISSIONCHANNEL.entity";
import { TRNITEMPURCHASEPERMISSIONCHANNEL } from "./TRNITEMPURCHASEPERMISSIONCHANNEL.entity";
import { TRNPMSPROPOSAL } from "./TRNPMSPROPOSAL.entity";
import { TRNTRAVELPERMISSIONCHANNEL } from "./TRNTRAVELPERMISSIONCHANNEL.entity";

@Index("IDX_MSTCOMMEMPLOYEE_USERNAME", ["USERNAME"])
@Entity()
export class MSTCOMMEMPLOYEE {
    @PrimaryGeneratedColumn()
    EMP_CODE: number

    @Column({ nullable: true })
    NAME: string

    @Column()
    DPT_CODE: number
    @ManyToOne(() => MSTCOMMDEPARTMENT, (department) => department.employee, {
        cascade: true
    })
    @JoinColumn({ name: "DPT_CODE" })
    department: MSTCOMMDEPARTMENT[];

    @Column({ nullable: true })
    EMP_SUB_ROLE_CODE: number
    // @Column()
    // EMP_ROLE_CODE: number
    // @ManyToOne(() => MSTEMPROLEMASTER, (role) => role.employee, {
    //     cascade: true
    // })
    @JoinColumn({ name: "EMP_ROLE_CODE" })
    role: MSTEMPROLEMASTER[];

    @Column({ nullable: true })
    EMAIL: string

    @Column({ nullable: true })
    CONTACT: string

    @Column({ nullable: true })
    USERNAME: string

    @Column({ nullable: true })
    PASSWORD: string

    @Column({ nullable: true })
    DATE: string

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

    @OneToMany(() => MSTEMPROLEDEFINE, employee => employee.employeeid, {
        cascade: ["insert", "update"]
    })
    employee: MSTEMPROLEDEFINE[];

    @OneToMany(() => TRNTRAVELPERMISSIONCHANNEL, travelEmpCode => travelEmpCode.travelEmpCode, {
        cascade: ["insert", "update"]
    })
    travelEmpCode: TRNTRAVELPERMISSIONCHANNEL[];

    @OneToMany(() => TRNITEMPURCHASEPERMISSIONCHANNEL, itemEmpCode => itemEmpCode.itemEmpCode, {
        cascade: ["insert", "update"]
    })
    itemEmpCode: TRNITEMPURCHASEPERMISSIONCHANNEL[];


    @OneToMany(() => TRNFELLOWPERMISSIONCHANNEL, fellowCode => fellowCode.fellowCode, {
        cascade: ["insert", "update"]
    })
    fellowCode: TRNFELLOWPERMISSIONCHANNEL[];

    @OneToMany(() => TRNPMSPROPOSAL, emp => emp.emp, {
        cascade: ["insert", "update"]
    })
    emp: TRNPMSPROPOSAL[];

    @OneToMany(() => SANCTIONAMOUNT, employeecode => employeecode.employeecode, {
        cascade: ["insert", "update"]
    })
    employeecode: SANCTIONAMOUNT[];

    @OneToMany(() => MSTFUNDINGAGENCY, table => table.table, {
        cascade: ["insert", "update"]
    })
    table: MSTFUNDINGAGENCY[];

    @OneToMany(() => EMAILMASTER, empemail => empemail.empemail, {
        cascade: ["insert", "update"]
    })
    empemail: EMAILMASTER[];

}