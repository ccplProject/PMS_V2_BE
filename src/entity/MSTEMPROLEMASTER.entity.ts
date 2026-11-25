import { ROLE_DEFINE } from "src/utility/user-defination/entity/role-define.entity";
import { ROLEHASPERMISSION } from "src/utility/user-defination/entity/role-has-permission.entity";
import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { EMAILMASTER } from "./EMAIL.entity";
import { MSTCOMMEMPLOYEE } from "./MSTCOMMEMPLOYEE.entity";
import { MSTDOCUMENT_FLOW_MASTER } from "./MSTDOCUMENT_FLOW_MASTER.entity";
import { MSTEMPROLEDEFINE } from "./MSTEMPROLEDEFINE.entity";
import { MSTEMPROLEHASPERMISSION } from "./MSTEMPROLEHASPERMISSION.entity";
import { MSTEMPSUBROLEMASTER } from "./MSTEMPSUBROLEMASTER.entity";
import { TRNFELLOWPERMISSIONCHANNEL } from "./TRNFELLOWPERMISSIONCHANNEL.entity";
import { TRNITEMPURCHASEPERMISSIONCHANNEL } from "./TRNITEMPURCHASEPERMISSIONCHANNEL.entity";
import { TRNTRAVELPERMISSIONCHANNEL } from "./TRNTRAVELPERMISSIONCHANNEL.entity";

@Entity()
export class MSTEMPROLEMASTER {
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

    @Column()
    STATUS_CODE: number

    @CreateDateColumn({ nullable: true })
    SYS_DATE: Date

    @Column({ nullable: true })
    USER_NAME: string

    @OneToMany(() => MSTCOMMEMPLOYEE, employee => employee.role, {
        cascade: ["insert", "update"]
    })
    employee: MSTCOMMEMPLOYEE[];

    @OneToMany(() => MSTEMPROLEDEFINE, role => role.empRole, {
        cascade: ["insert", "update"]
    })
    role: MSTEMPROLEDEFINE[];

    @OneToMany(() => MSTDOCUMENT_FLOW_MASTER, mstDocFlowMasterRole => mstDocFlowMasterRole.mstDocFlowMasterRole, {
        cascade: ["insert", "update"]
    })
    mstDocFlowMasterRole: MSTDOCUMENT_FLOW_MASTER[];

    @OneToMany(() => MSTEMPROLEHASPERMISSION, rolepermission => rolepermission.role, {
        cascade: ["insert", "update"]
    })
    rolepermission: MSTEMPROLEHASPERMISSION[];

    // @Column({ nullable: true })
    // Priority: number

    @Column({ default: 0 })
    APPROV_ACCESS: number



    @OneToMany(() => EMAILMASTER, travelEmpName => travelEmpName.email, {
        cascade: ["insert", "update"]
    })
    email: EMAILMASTER[];

    @OneToMany(() => MSTEMPSUBROLEMASTER, subrole => subrole.subrole, {
        cascade: ["insert", "update"]
    })
    subrole: MSTEMPSUBROLEMASTER[];

    // @OneToMany(() => TRNITEMPURCHASEPERMISSIONCHANNEL, ItemEmpName => ItemEmpName.ItemEmpName, {
    //     cascade: ["insert", "update"]
    // })
    // ItemEmpName: TRNITEMPURCHASEPERMISSIONCHANNEL[];


    // @OneToMany(() => TRNFELLOWPERMISSIONCHANNEL, fellowName => fellowName.fellowName, {
    //     cascade: ["insert", "update"]
    // })
    // fellowName: TRNFELLOWPERMISSIONCHANNEL[];
}