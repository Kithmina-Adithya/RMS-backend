import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { UserEntity } from "./user-entity";
import { FeedbackEntity } from "./feedback-entity";

@Entity("user_feedback")
export class UserFeedbackEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "integer" })
  userId!: number;

  @Column({ type: "integer" })
  feedback_id!: number;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  general_score?: number;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  comm_score?: number;

  @Column({ type: "text", nullable: true })
  comment?: string;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @ManyToOne(() => UserEntity, user => user.userFeedbacks)
  @JoinColumn({ name: "userId" })
  user!: UserEntity;

  @ManyToOne(() => FeedbackEntity, feedback => feedback.userFeedbacks)
  @JoinColumn({ name: "feedback_id" })
  feedback!: FeedbackEntity;
}