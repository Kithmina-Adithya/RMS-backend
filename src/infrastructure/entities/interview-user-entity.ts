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

  @CreateDateColumn()
  created_at!: Date;

  @Column({ type: "integer", nullable: true })
  basic_qualifications_feedback?: number;

  @Column({ type: 'varchar', length: 50, default: 'pending' })
  status!: string;

  @Column({ type: "text", nullable: true })
  comment?: string;

  @Column({ type: "integer", nullable: true })
  additional_qualifications_feedback?: number;

  @Column({ type: "integer", nullable: true })
  additional_experience_feedback?: number;

  @Column({ type: "integer", nullable: true })
  achievements_feedback?: number;

  @Column({ type: "integer", nullable: true })
  performance_feedback?: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  overall_feedback?: string;

  @ManyToOne(() => UserEntity, user => user.interviewUsers)
  @JoinColumn({ name: "userId" })
  user!: UserEntity;

  @ManyToOne(() => InterviewEntity, interview => interview.interviewUsers)
  @JoinColumn({ name: "interview_id" })
  interview!: InterviewEntity;
}