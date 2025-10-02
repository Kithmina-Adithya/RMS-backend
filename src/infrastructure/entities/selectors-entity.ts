import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { UserEntity } from "./user-entity";
import { VacancyEntity } from "./vacancy-entity";

@Entity("selectors")
export class SelectorEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "integer" })
  userId!: number;

  @Column({ type: "integer" })
  vacancy_id!: number;

  @CreateDateColumn()
  created_at!: Date;

  @ManyToOne(() => UserEntity, user => user.selectors)
  @JoinColumn({ name: "userId" })
  user!: UserEntity;

  @ManyToOne(() => VacancyEntity, vacancy => vacancy.selectors)
  @JoinColumn({ name: "vacancy_id" })
  vacancy!: VacancyEntity;
}