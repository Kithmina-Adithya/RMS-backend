// src/infrastructure/database/migrations/createFeaturesAndFeatureRoleTables.ts
import { MigrationInterface, QueryRunner, Table, Index } from 'typeorm';

export class CreateFeaturesAndFeatureRoleTables1700000000000 implements MigrationInterface {
    
    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create features table
        await queryRunner.createTable(
            new Table({
                name: 'features',
                columns: [
                    {
                        name: 'feature_id',
                        type: 'serial',
                        isPrimary: true,
                    },
                    {
                        name: 'feature_name',
                        type: 'varchar',
                        length: '100',
                        isUnique: true,
                        isNullable: false,
                    },
                    {
                        name: 'is_active',
                        type: 'boolean',
                        default: true,
                        isNullable: false,
                    },
                    {
                        name: 'createdAt',
                        type: 'timestamp',
                        default: 'CURRENT_TIMESTAMP',
                        isNullable: false,
                    },
                    {
                        name: 'updatedAt',
                        type: 'timestamp',
                        default: 'CURRENT_TIMESTAMP',
                        isNullable: false,
                    },
                ],
            })
        );

        // Create feature_role junction table
        await queryRunner.createTable(
            new Table({
                name: 'feature_role',
                columns: [
                    {
                        name: 'feature_id',
                        type: 'integer',
                        isNullable: false,
                    },
                    {
                        name: 'role_id',
                        type: 'integer',
                        isNullable: false,
                    },
                ],
            })
        );

        // Add foreign key constraints
        await queryRunner.query(`
            ALTER TABLE feature_role 
            ADD CONSTRAINT fk_feature_role_feature_id 
            FOREIGN KEY (feature_id) REFERENCES features(feature_id) 
            ON DELETE CASCADE ON UPDATE CASCADE
        `);

        await queryRunner.query(`
            ALTER TABLE feature_role 
            ADD CONSTRAINT fk_feature_role_role_id 
            FOREIGN KEY (role_id) REFERENCES roles(role_id) 
            ON DELETE CASCADE ON UPDATE CASCADE
        `);

        // Add composite primary key
        await queryRunner.query(`
            ALTER TABLE feature_role 
            ADD CONSTRAINT pk_feature_role 
            PRIMARY KEY (feature_id, role_id)
        `);

        // Insert hardcoded features
        await queryRunner.query(`
            INSERT INTO features (feature_name, is_active) VALUES 
            ('CREATE_USER', true),
            ('UPDATE_USER', true),
            ('DELETE_USER', true),
            ('VIEW_USERS', true),
            ('CREATE_ROLE', true),
            ('UPDATE_ROLE', true),
            ('DELETE_ROLE', true),
            ('VIEW_ROLES', true),
            ('VIEW_ACTIVITY_LOGS', true)
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('feature_role');
        await queryRunner.dropTable('features');
    }
}