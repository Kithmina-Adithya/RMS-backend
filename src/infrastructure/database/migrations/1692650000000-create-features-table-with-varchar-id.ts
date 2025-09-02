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
            ('UM001', 'View User', true),
            ('UM002', 'Add User', true),
            ('UM003', 'Edit User', true),
            ('UM004', 'Active/ deactive User', true),
            ('UM005', 'Customize Features', true),
            ('UM006', 'Reset Password', true),
            ('DM001', 'View Department', true)
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('features');
    }
}