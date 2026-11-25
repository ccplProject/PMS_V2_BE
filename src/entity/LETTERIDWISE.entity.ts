import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class LETTERIDWISE{
    @PrimaryGeneratedColumn()
    id:number;

    @Column()
    tran_no : number;

    @Column()
    type: string;

    @Column()
    content: string;
}