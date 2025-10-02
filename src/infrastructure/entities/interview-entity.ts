import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from "typeorm";
import { InterviewProcessEntity } from "./interview-process-entity";
import { InterviewStatusEntity } from "./interview-status-entity";
import { ApplicationInterviewEntity } from "./application-interview-entity";
import { InterviewUserEntity } from "./interview-user-entity";
import { FeedbackEntity } from "./feedback-entity";

@Entity("interview")
export class InterviewEntity {
  @PrimaryGeneratedColumn()
  interview_id!: number;

  @Column({ type: "integer" })
  interview_process_id!: number;

  @Column({ type: "date" })
  date!: Date;

  @Column({ type: "varchar", length: 50 })
  time_slot!: string;

  @Column({ type: "text", nullable: true })
  meeting_URL?: string;

  @Column({ type: "text", nullable: true })
  details?: string;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @ManyToOne(() => InterviewProcessEntity, interviewProcess => interviewProcess.interviews)
  @JoinColumn({ name: "interview_process_id" })
  interviewProcess!: InterviewProcessEntity;

  @OneToMany(() => InterviewStatusEntity, interviewStatus => interviewStatus.interview)
  interviewStatuses!: InterviewStatusEntity[];

  @OneToMany(() => ApplicationInterviewEntity, applicationInterview => applicationInterview.interview)
  applicationInterviews!: ApplicationInterviewEntity[];

  @OneToMany(() => InterviewUserEntity, interviewUser => interviewUser.interview)
  interviewUsers!: InterviewUserEntity[];

  @OneToMany(() => FeedbackEntity, feedback => feedback.interview)
  feedbacks!: FeedbackEntity[];
}