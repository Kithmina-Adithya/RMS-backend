import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from "typeorm";
import { JobProfileEntity } from "./job-profile-entity";

@Entity("departments")
export class DepartmentEntity {
  @PrimaryGeneratedColumn()
  department_id!: number;

  @Column({ type: "varchar", length: 100, unique: true })
  department_name!: string;

  @Column({ type: "boolean", default: true })
  is_active!: boolean;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @OneToMany(() => JobProfileEntity, jobProfile => jobProfile.department)
  jobProfiles!: JobProfileEntity[];
}