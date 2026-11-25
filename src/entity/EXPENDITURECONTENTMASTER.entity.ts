import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class EXPENDITURECONTENTMASTER{
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    type: string;

    @Column()
    content: string;
}