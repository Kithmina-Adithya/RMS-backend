import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { InterviewEntity } from "./interview-entity";
import { ApplicationEntity } from "./application-entity";

@Entity("application_interview")
export class ApplicationInterviewEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "integer" })
  interview_id!: number;

  @Column({ type: "integer" })
  application_id!: number;

  @CreateDateColumn()
  created_at!: Date;

  @ManyToOne(() => InterviewEntity, interview => interview.applicationInterviews)
  @JoinColumn({ name: "interview_id" })
  interview!: InterviewEntity;

  @ManyToOne(() => ApplicationEntity, application => application.applicationInterviews)
  @JoinColumn({ name: "application_id" })
  application!: ApplicationEntity;
}