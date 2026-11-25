import { MSTCOMMEMPLOYEE } from "../entity/MSTCOMMEMPLOYEE.entity";
import { MSTEMPROLEMASTER } from "src/entity/MSTEMPROLEMASTER.entity";
import { Index, Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";

@Index("IDX_MSTEMPROLEDEFINE_UserId", ["UserId"])
@Entity()
export class MSTEMPROLEDEFINE {

    @PrimaryGeneratedColumn()
    id: Number;

    @Column()
    UserId: Number;

    @Column()
    EmpRoleID: Number;

    @ManyToOne(type => MSTEMPROLEMASTER, empRole => empRole.role)
    @JoinColumn({ name: "EmpRoleID" })
    empRole: MSTEMPROLEMASTER[]

    @ManyToOne(type => MSTCOMMEMPLOYEE, employeeid => employeeid.employee)
    @JoinColumn({ name: "UserId" })
    employeeid: MSTCOMMEMPLOYEE[]
}