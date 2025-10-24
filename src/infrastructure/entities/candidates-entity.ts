import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany
} from "typeorm";
import { ApplicationEntity } from "./application-entity";

@Entity("candidates")
export class CandidateEntity {
  @PrimaryGeneratedColumn()
  candidate_id!: number;

  @Column({ type: "varchar", length: 255 })
  name!: string;

  @Column({ type: "varchar", length: 255, unique: true })
  email!: string;

  @Column({ type: "varchar", length: 255 })
  password!: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  phone_number?: string;

  @Column({ type: "text", nullable: true })
  linkedIn_link?: string;

  @Column({ type: "text", nullable: true })
  github_link?: string;

  @Column({ type: "text", nullable: true })
  portfolio_link?: string;

  @Column({ type: "date", nullable: true })
  join_date?: Date;

  @Column({ type: "varchar", length: 50, default: "Active" })
  status!: string;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @OneToMany(() => ApplicationEntity, application => application.candidate)
  applications!: ApplicationEntity[];
}
