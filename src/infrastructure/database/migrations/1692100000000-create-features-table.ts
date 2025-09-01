import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateFeaturesTable1692100000000 implements MigrationInterface {
    name = 'CreateFeaturesTable1692100000000'
    
    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create features table
        await queryRunner.createTable(
            new Table({
                name: 'features',
                columns: [
                    {
                        name: 'feature_id',
                        type: 'integer',
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: 'increment',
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

        // Insert hardcoded features
        // await queryRunner.query(`
        //     INSERT INTO features (feature_name, is_active) VALUES 
        //     ('Create user', true),
        //     ('Update user', true),
        //     ('Delete user', true),
        //     ('View users', true),
        //     ('Create role', true),
        //     ('Update role', true),
        //     ('Delete role', true),
        //     ('View roles', true),
        //     ('View activity logs', true),
        //     ('Dashboard', true),
        //     ('User management', true),
        //     ('Department management', true),
        //     ('Job profile management', true),
        //     ('Candidate management', true),
        //     ('System management', true)
        // `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('features');
    }
}