import { Entity, PrimaryGeneratedColumn, Column, ManyToMany, PrimaryColumn } from "typeorm";
import { RoleEntity } from "./role-entity";
import { UserEntity } from "./user-entity";

@Entity('features')
export class FeatureEntity {
    @PrimaryColumn({ type: 'varchar', length: 10 })
    feature_id!: string;

    @Column({ type: 'varchar', length: 100, unique: true })
    feature_name!: string;

    @Column({ type: 'boolean', default: true })
    is_active!: boolean;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    createdAt!: Date;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP', onUpdate: 'CURRENT_TIMESTAMP' })
    updatedAt!: Date;

    @ManyToMany(() => RoleEntity, role => role.features)
    roles!: RoleEntity[];

    @ManyToMany(() => UserEntity, user => user.customFeatures)
    users!: UserEntity[];
}