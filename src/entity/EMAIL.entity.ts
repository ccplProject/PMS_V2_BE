import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { MSTEMPROLEMASTER } from './MSTEMPROLEMASTER.entity'
import { MSTCOMMEMPLOYEE } from './MSTCOMMEMPLOYEE.entity'
@Entity()
export class EMAILMASTER{
    @PrimaryGeneratedColumn()
    CODE: number;

    @Column()
    ROLE_CODE: number;
    @ManyToOne(() => MSTEMPROLEMASTER, (email) => email.email, {
        cascade: true
    })
    @JoinColumn({ name: "ROLE_CODE" })
    email: MSTEMPROLEMASTER[];

    @Column()
    USER_CODE: number;
    @ManyToOne(() => MSTCOMMEMPLOYEE, (empemail) => empemail.empemail, {
        cascade: true
    })
    @JoinColumn({ name: "USER_CODE" })
    empemail: MSTCOMMEMPLOYEE[];

    @Column()
    EMAIL: string;

    @Column()
    PASSWORD: string;
}