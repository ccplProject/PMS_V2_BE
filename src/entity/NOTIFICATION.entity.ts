import { Index, Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Index("IDX_notification_TRAN_NO", ["TRAN_NO"])
@Entity()
export class notification{
    @PrimaryGeneratedColumn()
    id: number;

    @Column({nullable:true})
    TRAN_NO: number;

    @Column({nullable:true})
    Message: string;

    @Column({nullable:true})
    From_id: number;

    @Column({nullable:true})
    From_dept: number;

    @Column({nullable: true})
    To_id: number;

    @Column({nullable:true})
    To_dept: number;

    @Column({nullable: true,default:0})
    Status : number

}