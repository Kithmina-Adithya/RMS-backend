import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from "typeorm";
import { CandidateEntity } from "./candidates-entity";
import { JobProfileEntity } from "./job-profile-entity";
import { UserEntity } from "./user-entity";
import { InterviewStatusEntity } from "./interview-status-entity";
import { ApplicationInterviewEntity } from "./application-interview-entity";
import { FeedbackEntity } from "./feedback-entity";

@Entity("application")
export class ApplicationEntity {
  @PrimaryGeneratedColumn()
  application_id!: number;

  @Column({ type: "integer" })
  candidate_id!: number;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  knowledge_score?: number;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  skill_score?: number;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  value_score?: number;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  experience_score?: number;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  certification_score?: number;

  @Column({ type: "text", nullable: true })
  AI_report_link?: string;

  @Column({ type: "text", nullable: true })
  CV_PDF_link?: string;

  @Column({ type: "integer" })
  job_profile_id!: number;

  @Column({ type: "integer", nullable: true })
  selector_id?: number;

  @Column({ type: "varchar", length: 50, default: "Pending" })
  status!: string;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @ManyToOne(() => CandidateEntity, candidate => candidate.applications)
  @JoinColumn({ name: "candidate_id" })
  candidate!: CandidateEntity;

  @ManyToOne(() => JobProfileEntity, jobProfile => jobProfile.applications)
  @JoinColumn({ name: "job_profile_id" })
  jobProfile!: JobProfileEntity;

  @ManyToOne(() => UserEntity, user => user.selectedApplications)
  @JoinColumn({ name: "selector_id" })
  selector?: UserEntity;

  @OneToMany(() => InterviewStatusEntity, interviewStatus => interviewStatus.application)
  interviewStatuses!: InterviewStatusEntity[];

  @OneToMany(() => ApplicationInterviewEntity, applicationInterview => applicationInterview.application)
  applicationInterviews!: ApplicationInterviewEntity[];

  @OneToMany(() => FeedbackEntity, feedback => feedback.application)
  feedbacks!: FeedbackEntity[];
}