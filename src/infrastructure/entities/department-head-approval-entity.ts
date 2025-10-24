import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from "typeorm";
import { UserEntity } from "./user-entity";
import { ApplicationEntity } from "./application-entity";

@Entity("department_head_approval")
export class DepartmentHeadApprovalEntity {
  @PrimaryGeneratedColumn()
  approval_id!: number;

  @Column({ type: "integer" })
  approver_id!: number;

  @Column({ type: "varchar", length: 50, default: "Pending" })
  status!: string;

  @Column({ type: "text", nullable: true })
  comments?: string;

  @Column({ type: "timestamp", nullable: true })
  approved_at?: Date;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @ManyToOne(() => UserEntity, user => user.departmentHeadApprovals)
  @JoinColumn({ name: "approver_id" })
  approver!: UserEntity;

  @OneToMany(() => ApplicationEntity, application => application.departmentHeadApproval)
  applications!: ApplicationEntity[];
}
