import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, JoinColumn, ManyToOne } from "typeorm";
import { JobProfileEntity } from "./job-profile-entity";
import { UserEntity } from "./user-entity";

@Entity("departments")
export class DepartmentEntity {
  @PrimaryGeneratedColumn()
  department_id!: number;

  @Column({ type: "varchar", length: 100, unique: true })
  department_name!: string;

  @Column({ type: "boolean", default: true })
  is_active!: boolean;

  @Column({ type: "integer", nullable: true })
  department_head_id?: number | null;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @OneToMany(() => JobProfileEntity, jobProfile => jobProfile.department)
  jobProfiles!: JobProfileEntity[];

  @ManyToOne(() => UserEntity, user => user.headedDepartments)
  @JoinColumn({ name: "department_head_id" })
  departmentHead?: UserEntity;
}