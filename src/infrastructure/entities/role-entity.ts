import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from "typeorm";
import { UserEntity } from "./user-entity";

@Entity("roles")
export class RoleEntity {
  @PrimaryGeneratedColumn()
  role_id!: number;

  @Column({ type: "varchar", length: 100, unique: true })
  role_name!: string;

  @Column({ type: "boolean", default: true })
  is_active!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @OneToMany(() => UserEntity, user => user.role_id)
  users!: UserEntity[];
}