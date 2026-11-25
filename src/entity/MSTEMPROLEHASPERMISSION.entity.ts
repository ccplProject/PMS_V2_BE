import { timeStamp } from 'console';
import { MSTEMPROLEMASTER } from 'src/entity/MSTEMPROLEMASTER.entity';
import { Column, CreateDateColumn, Entity, Generated, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity()
export class MSTEMPROLEHASPERMISSION {
    @PrimaryGeneratedColumn()
    id : number

    @Column()
    Menus:String;

    @Column()
    roleID:number;

    @ManyToOne(() => MSTEMPROLEMASTER, (role) => role.rolepermission, {
        cascade: true
    })
    @JoinColumn({ name: "roleID" })
    role: MSTEMPROLEMASTER[];

}