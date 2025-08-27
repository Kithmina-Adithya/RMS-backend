import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, ManyToMany, JoinTable } from "typeorm";
import { UserEntity } from "./user-entity";
import { FeatureEntity } from "./feature-entity";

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

 @ManyToMany(() => FeatureEntity, feature => feature.roles)
    @JoinTable({
        name: 'feature_role',
        joinColumn: {
            name: 'role_id',
            referencedColumnName: 'role_id'
        },
        inverseJoinColumn: {
            name: 'feature_id',
            referencedColumnName: 'feature_id'
        }
    })
    features!: FeatureEntity[];
}