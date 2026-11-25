import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class LETTERIDWISEEXPENDITURE{
    @PrimaryGeneratedColumn()
    id:number;

    @Column()
    tran_no : number;

    @Column()
    type: string;

    @Column()
    content: string;
}