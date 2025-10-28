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
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('features');
    }
}