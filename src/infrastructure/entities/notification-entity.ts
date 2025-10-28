import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { UserEntity } from "./user-entity";

@Entity("notifications")
export class NotificationEntity {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "integer" })
    user_id!: number;

    @Column({ type: "text" })
    message!: string;

    @Column({ type: "boolean", default: false })
    is_read!: boolean;

    @ManyToOne(() => UserEntity, user => user.notifications, { onDelete: "CASCADE" })
    @JoinColumn({ name: "user_id" })
    user!: UserEntity;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}