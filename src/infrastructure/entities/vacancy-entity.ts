import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from "typeorm";
import { JobProfileEntity } from "./job-profile-entity";
import { InterviewProcessEntity } from "./interview-process-entity";
import { SelectorEntity } from "./selectors-entity";
import { ApplicationEntity } from "./application-entity";
import { InterviewEntity } from "./interview-entity";

@Entity("vacancy")
export class VacancyEntity {
  @PrimaryGeneratedColumn()
  vacancy_id!: number;

  @Column({ type: "integer" })
  job_profile_id!: number;

  @Column({ type: "date" })
  start_date!: Date;

  @Column({ type: "date" })
  end_date!: Date;

  @Column({ type: "integer" })
  count!: number;

  @Column({ type: "varchar", length: 50, default: "Active" })
  status!: string;

  @Column({ type: "varchar", length: 255 })
  job_type!: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  additional_details?: string;

  @Column({ type: "varchar", length: 50, default: "On-site" })
  work_location_type!: string; // "Remote", "Hybrid", "On-site"

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @ManyToOne(() => JobProfileEntity, jobProfile => jobProfile.vacancies)
  @JoinColumn({ name: "job_profile_id" })
  jobProfile!: JobProfileEntity;

  @OneToMany(() => InterviewProcessEntity, interviewProcess => interviewProcess.vacancy)
  interviewProcesses!: InterviewProcessEntity[];

  @OneToMany(() => SelectorEntity, selector => selector.vacancy)
  selectors!: SelectorEntity[];

  @OneToMany(() => ApplicationEntity, application => application.vacancy)
  applications!: ApplicationEntity[];

  @OneToMany(() => InterviewEntity, interview => interview.vacancy)
  interviews!: InterviewEntity[];
}