import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateFeaturesTableWithVarcharId1692650000000 implements MigrationInterface {
    name = 'CreateFeaturesTableWithVarcharId1692650000000'
    
    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create features table with VARCHAR primary key
        await queryRunner.createTable(
            new Table({
                name: 'features',
                columns: [
                    {
                        name: 'feature_id',
                        type: 'varchar',
                        length: '10',
                        isPrimary: true,
                        isNullable: false,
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
                        onUpdate: 'CURRENT_TIMESTAMP',
                        isNullable: false,
                    },
                ],
            }),
            true
        );

        // Insert initial features with string IDs
        await queryRunner.query(`
            INSERT INTO features (feature_id, feature_name, is_active) VALUES 
            ('UA001', 'Create user', true),
            ('UA002', 'Update user', true),
            ('UA003', 'Delete user', true),
            ('UA004', 'View users', true),
            ('RA001', 'Create role', true),
            ('RA002', 'Update role', true),
            ('RA003', 'Delete role', true),
            ('RA004', 'View roles', true),
            ('AL001', 'View activity logs', true),
            ('DA001', 'Dashboard', true),
            ('UM001', 'User management', true),
            ('DM001', 'Department management', true),
            ('JP001', 'Job profile management', true),
            ('CM001', 'Candidate management', true),
            ('SM001', 'System management', true)
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('features');
    }
}