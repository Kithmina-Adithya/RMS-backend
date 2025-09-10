import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from "typeorm";
import { DepartmentEntity } from "./department-entity";
import { UserEntity } from "./user-entity";

@Entity("job_profiles")
export class JobProfileEntity {
  @PrimaryGeneratedColumn()
  job_profile_id!: number;

  @Column({ type: "varchar", length: 150 })
  job_title!: string;

  @Column({ type: "integer" })
  department_id!: number;

  @Column({ type: "varchar", length: 100 })
  designation!: string;

  @Column({ type: "text", nullable: true })
  skills?: string;

  @Column({ type: "text", nullable: true })
  values?: string;

  @Column({ type: "text", nullable: true })
  knowledge?: string;

  @Column({ type: "text", nullable: true })
  experience?: string;

  @Column({ type: "integer", nullable: true })
  approved_by?: number;

  @Column({ type: "boolean", default: false })
  is_approved!: boolean;

  @Column({ type: "boolean", default: true })
  is_active!: boolean;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @ManyToOne(() => DepartmentEntity, department => department.jobProfiles)
  @JoinColumn({ name: "department_id" })
  department!: DepartmentEntity;

  @OneToMany(() => UserEntity, user => user.jobProfile)
  users!: UserEntity[];
}