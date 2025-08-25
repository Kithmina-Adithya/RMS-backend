import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { UserEntity } from "./user-entity";

@Entity('activitylogs')
export class ActivityLogEntity {
  @PrimaryGeneratedColumn()
  loggedId!: number;

  @Column()
  userId!: number;

  @ManyToOne(() => UserEntity, user => user.activityLogs)
  @JoinColumn({ name: 'userId' })
  user!: UserEntity;

  @Column({ length: 255 })
  action!: string;

  @CreateDateColumn()
  timestamp!: Date;

  // Add constructor
  constructor(userId?: number, action?: string) {
    if (userId !== undefined) this.userId = userId;
    if (action !== undefined) this.action = action;
  }
}