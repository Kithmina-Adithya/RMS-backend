import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany, ManyToMany, JoinTable } from "typeorm";
import { RoleEntity } from "./role-entity";
import { ActivityLogEntity } from "./activity-log-entity";
import { JobProfileEntity } from "./job-profile-entity";
import { FeatureEntity } from "./feature-entity";
import { DepartmentEntity } from "./department-entity";
import { SelectorEntity } from "./selectors-entity";
import { InterviewUserEntity } from "./interview-user-entity";
import { ApplicationEntity } from "./application-entity";
import { DepartmentHeadApprovalEntity } from "./department-head-approval-entity";
import { HrApprovalEntity } from "./hr-approval-entity";
import { NotificationEntity } from "./notification-entity";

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

  @ManyToMany(() => FeatureEntity, feature => feature.users)
  @JoinTable({
      name: 'feature_user',
      joinColumn: {
          name: 'userId',
          referencedColumnName: 'id'
      },
      inverseJoinColumn: {
          name: 'feature_id',
          referencedColumnName: 'feature_id'
      }
  })
  customFeatures!: FeatureEntity[];

  @OneToMany(() => DepartmentEntity, department => department.departmentHead)
  headedDepartments!: DepartmentEntity[];

  @OneToMany(() => ApplicationEntity, application => application.selector)
  selectedApplications!: ApplicationEntity[];

  @OneToMany(() => InterviewUserEntity, interviewUser => interviewUser.user)
  interviewUsers!: InterviewUserEntity[];

  @OneToMany(() => SelectorEntity, selector => selector.user)
  selectors!: SelectorEntity[];

  @OneToMany(() => DepartmentHeadApprovalEntity, approval => approval.approver)
  departmentHeadApprovals!: DepartmentHeadApprovalEntity[];

  @OneToMany(() => HrApprovalEntity, approval => approval.approver)
  hrApprovals!: HrApprovalEntity[];

  @OneToMany(() => NotificationEntity, notification => notification.user)
  notifications!: NotificationEntity[];
}