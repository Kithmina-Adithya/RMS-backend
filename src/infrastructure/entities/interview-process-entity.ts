import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from "typeorm";
import { VacancyEntity } from "./vacancy-entity";
import { InterviewEntity } from "./interview-entity";

@Entity("interview_process")
export class InterviewProcessEntity {
  @PrimaryGeneratedColumn()
  interview_process_id!: number;

  @Column({ type: "varchar", length: 255 })
  name!: string;

  @Column({ type: "integer" })
  vacancy_id!: number;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @ManyToOne(() => VacancyEntity, vacancy => vacancy.interviewProcesses)
  @JoinColumn({ name: "vacancy_id" })
  vacancy!: VacancyEntity;

  @OneToMany(() => InterviewEntity, interview => interview.interviewProcess)
  interviews!: InterviewEntity[];
}