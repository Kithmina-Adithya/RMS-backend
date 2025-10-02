import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from "typeorm";
import { ApplicationEntity } from "./application-entity";
import { InterviewEntity } from "./interview-entity";
import { UserFeedbackEntity } from "./user-feedback-entity";

@Entity("feedback")
export class FeedbackEntity {
  @PrimaryGeneratedColumn()
  feedback_id!: number;

  @Column({ type: "integer" })
  application_id!: number;

  @Column({ type: "integer" })
  interview_id!: number;

  @Column({ type: "varchar", length: 50, default: "Pending" })
  status!: string;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @ManyToOne(() => ApplicationEntity, application => application.feedbacks)
  @JoinColumn({ name: "application_id" })
  application!: ApplicationEntity;

  @ManyToOne(() => InterviewEntity, interview => interview.feedbacks)
  @JoinColumn({ name: "interview_id" })
  interview!: InterviewEntity;

  @OneToMany(() => UserFeedbackEntity, userFeedback => userFeedback.feedback)
  userFeedbacks!: UserFeedbackEntity[];
}