import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from "typeorm";
import { InterviewProcessEntity } from "./interview-process-entity";
import { ApplicationInterviewEntity } from "./application-interview-entity";
import { InterviewUserEntity } from "./interview-user-entity";
import { VacancyEntity } from "./vacancy-entity";
import { ApplicationEntity } from "./application-entity";

@Entity("interview")
export class InterviewEntity {
  @PrimaryGeneratedColumn()
  interview_id!: number;

  @Column({ type: "integer" })
  interview_process_id!: number;

  @Column({ type: "integer" })
  vacancy_id!: number;

  @Column({ type: "integer" })
  application_id!: number;

  @Column({ type: "date", nullable: true })
  date!: Date;

  @Column({ type: "varchar", length: 50, nullable: true })
  time_slot!: string;

  @Column({ type: "text", nullable: true })
  meeting_URL?: string;

  @Column({ type: "text", nullable: true })
  details?: string;

  @Column({ type: "varchar", length: 50, default: "Scheduled" })
  status!: string;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @ManyToOne(() => InterviewProcessEntity, interviewProcess => interviewProcess.interviews)
  @JoinColumn({ name: "interview_process_id" })
  interviewProcess!: InterviewProcessEntity;

  @ManyToOne(() => VacancyEntity, vacancy => vacancy.interviews)
  @JoinColumn({ name: "vacancy_id" })
  vacancy!: VacancyEntity;

  @ManyToOne(() => ApplicationEntity, application => application.interviews)
  @JoinColumn({ name: "application_id" })
  application!: ApplicationEntity;

  @OneToMany(() => ApplicationInterviewEntity, applicationInterview => applicationInterview.interview)
  applicationInterviews!: ApplicationInterviewEntity[];

  @OneToMany(() => InterviewUserEntity, interviewUser => interviewUser.interview)
  interviewUsers!: InterviewUserEntity[];
}