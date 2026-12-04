import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn, Unique } from "typeorm";

/**
 * Admin configuration: which cashbook budget head (e.g. A.2.P.51 / B.2.P.106) is used by default
 * for a scheme and an item type (Recurring / Non Recurring).
 */
@Entity()
@Unique(['SCHEME_CODE', 'ITEM_TYPE'])
export class SCHEMEBUDGETHEAD {
    @PrimaryGeneratedColumn()
    CODE: number

    @Column()
    SCHEME_CODE: number

    // 'Recurring' | 'Non Recurring'
    @Column()
    ITEM_TYPE: string

    // budget head label as shown in cashbook, e.g. A.2.P.51
    @Column()
    BUDGET_HEAD: string

    // GL account number of that head (optional, helps the cashbook dropdown to pre-select)
    @Column({ type: 'bigint', nullable: true })
    GL_ACNO: string

    @Column({ nullable: true })
    USER_NAME: string

    @CreateDateColumn({ nullable: true })
    SYSADD_DATETIME: Date

    @UpdateDateColumn({ nullable: true })
    SYSCHNG_DATETIME: Date
}
