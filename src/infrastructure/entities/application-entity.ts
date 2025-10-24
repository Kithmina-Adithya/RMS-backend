import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from "typeorm";
import { CandidateEntity } from "./candidates-entity";
import { JobProfileEntity } from "./job-profile-entity";
import { UserEntity } from "./user-entity";
import { ApplicationInterviewEntity } from "./application-interview-entity";
import { VacancyEntity } from "./vacancy-entity";
import { InterviewEntity } from "./interview-entity";
import { DepartmentHeadApprovalEntity } from "./department-head-approval-entity";
import { HrApprovalEntity } from "./hr-approval-entity";

@Entity("application")
export class ApplicationEntity {
  @PrimaryGeneratedColumn()
  application_id!: number;

  @Column({ type: "integer" })
  candidate_id!: number;

  @Column({ type: "text", nullable: true })
  Cover_Letter_Link?: string | null;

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
  vacancy_id!: number;

  @Column({ type: "integer", nullable: true })
  selector_id?: number;

  @Column({ type: "varchar", length: 50, default: "Pending" })
  status!: string;

  @Column({ type: "integer", nullable: true })
  department_head_approval_id?: number;

  @Column({ type: "integer", nullable: true })
  hr_approval_id?: number;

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

  @ManyToOne(() => VacancyEntity, vacancy => vacancy.applications)
  @JoinColumn({ name: "vacancy_id" })
  vacancy!: VacancyEntity;

  @OneToMany(() => ApplicationInterviewEntity, applicationInterview => applicationInterview.application)
  applicationInterviews!: ApplicationInterviewEntity[];
  
  @OneToMany(() => InterviewEntity, interview => interview.application)
  interviews!: InterviewEntity[];

  @ManyToOne(() => DepartmentHeadApprovalEntity, approval => approval.applications)
  @JoinColumn({ name: "department_head_approval_id" })
  departmentHeadApproval?: DepartmentHeadApprovalEntity;

  @ManyToOne(() => HrApprovalEntity, approval => approval.applications)
  @JoinColumn({ name: "hr_approval_id" })
  hrApproval?: HrApprovalEntity;
}