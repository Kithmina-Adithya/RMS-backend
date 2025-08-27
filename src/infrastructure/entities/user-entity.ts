import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from "typeorm";
import { RoleEntity } from "./role-entity";
import { ActivityLogEntity } from "./activity-log-entity";
import { JobProfileEntity } from "./job-profile-entity";

@Entity("users")
export class UserEntity {
  @PrimaryColumn({ type: "integer" }) 
  id!: number;

  @Column({ type: "varchar", length: 100 })
  name!: string;

  @Column({ type: "varchar", length: 150, unique: true })
  email!: string;

  @Column({ type: "varchar", length: 255 })
  password!: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  phone?: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  profile_picture_url?: string;

  @Column({ type: "boolean", default: true })
  is_active!: boolean;

  @Column({ type: "integer", nullable: true })
  role_id?: number;

  @Column({ type: "integer", nullable: true }) 
  job_profile_id?: number;

  @ManyToOne(() => RoleEntity, role => role.users)
  @JoinColumn({ name: "role_id" })
  role!: RoleEntity;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @OneToMany(() => ActivityLogEntity, (activityLog) => activityLog.userId)
  activityLogs!: ActivityLogEntity[];

  @ManyToOne(() => JobProfileEntity, jobProfile => jobProfile.users)
  @JoinColumn({ name: "job_profile_id" })
  jobProfile!: JobProfileEntity;
}