import { Entity, PrimaryGeneratedColumn, Column, ManyToMany, JoinTable } from "typeorm";
import { RoleEntity } from "./role-entity";

@Entity('features')
export class FeatureEntity {
    @PrimaryGeneratedColumn()
    feature_id!: number;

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
}