import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { ApplicationEntity } from "./application-entity";
import { InterviewEntity } from "./interview-entity";

@Entity("interview_status")
export class InterviewStatusEntity {
  @PrimaryGeneratedColumn()
  interview_status_id!: number;

  @Column({ type: "integer" })
  application_id!: number;

  @Column({ type: "integer" })
  interview_id!: number;

  @Column({ type: "varchar", length: 50, default: "Scheduled" })
  status!: string;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @ManyToOne(() => ApplicationEntity, application => application.interviewStatuses)
  @JoinColumn({ name: "application_id" })
  application!: ApplicationEntity;

  @ManyToOne(() => InterviewEntity, interview => interview.interviewStatuses)
  @JoinColumn({ name: "interview_id" })
  interview!: InterviewEntity;
}