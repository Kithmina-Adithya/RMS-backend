import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { UserEntity } from "./user-entity";
import { InterviewEntity } from "./interview-entity";

@Entity("interview_user")
export class InterviewUserEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "integer" })
  userId!: number;

  @Column({ type: "integer" })
  interview_id!: number;

  @Column({ type: "text", nullable: true })
  comment?: string;

  @Column({ type: "integer", nullable: true })
  communication_score?: number;

  @Column({ type: 'varchar', length: 50, default: 'pending' })
  status!: string;

  @CreateDateColumn()
  created_at!: Date;

  @ManyToOne(() => UserEntity, user => user.interviewUsers)
  @JoinColumn({ name: "userId" })
  user!: UserEntity;

  @ManyToOne(() => InterviewEntity, interview => interview.interviewUsers)
  @JoinColumn({ name: "interview_id" })
  interview!: InterviewEntity;
}