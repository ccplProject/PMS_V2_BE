import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class CONTENTMASTER{
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    type: string;

    @Column()
    content: string;
}