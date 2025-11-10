import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from "typeorm";
import { DepartmentEntity } from "./department-entity";
import { UserEntity } from "./user-entity";
import { ApplicationEntity } from "./application-entity";
import { VacancyEntity } from "./vacancy-entity";

@Entity("job_profiles")
export class JobProfileEntity {
  @PrimaryGeneratedColumn()
  job_profile_id!: number;

  @Column({ type: "varchar", length: 150 })
  job_profile_title!: string;

  @Column({ type: "integer" })
  department_id!: number;

  @Column({ type: "text", nullable: true })
  description?: string;

  @Column({ type: "text", nullable: true })
  requirements?: string;

  @Column({ type: "text", nullable: true })
  skills?: string;

  @Column({ type: "text", nullable: true })
  values?: string;

  @Column({ type: "text", nullable: true })
  knowledge?: string;

  @Column({ type: "text", nullable: true })
  experience?: string;

  @Column({ type: "integer", nullable: true })
  carder_amount?: number;

  @Column({ type: "integer", nullable: true })
  reporting_job_id?: number;

  @Column({ type: "varchar", length: 20 })
  status!: string;

  @Column({ type: "text", nullable: true })
  rejection_reason?: string;

  @Column({ type: "text", nullable: true })
  certifications?: string;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @ManyToOne(() => DepartmentEntity, department => department.jobProfiles)
  @JoinColumn({ name: "department_id" })
  department!: DepartmentEntity;

  @OneToMany(() => UserEntity, user => user.jobProfile)
  users!: UserEntity[];

  @OneToMany(() => VacancyEntity, vacancy => vacancy.jobProfile)
  vacancies!: VacancyEntity[];

  @OneToMany(() => ApplicationEntity, application => application.jobProfile)
  applications!: ApplicationEntity[];
}

 //alter table job_profiles
 //add column carder_amount int,
 //add column certifications text,
 //add column status varchar(20),
 //add column rejection_reason text,
 //add column reporting_job_id int;

// alter table job_profiles rename job_title to job_profile_title;
 
// alter table job_profiles drop column cloudinary_public_id;
 
// alter table job_profiles drop column pdf_file_name;
 
// alter table job_profiles drop column pdf_file_path;
 
// alter table job_profiles drop column is_active;
 
// alter table job_profiles drop column is_approved:
 
// alter table job_profiles drop column approved_by;
 