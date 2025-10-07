import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

export class CreateFeatureUserTable1692680000000 implements MigrationInterface {
    name = 'CreateFeatureUserTable1692680000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create feature_user junction table
        await queryRunner.createTable(
            new Table({
                name: 'feature_user',
                columns: [
                    {
                        name: 'feature_id',
                        type: 'varchar',
                        length: '10',
                        isPrimary: true,
                        isNullable: false,
                    },
                    {
                        name: 'userId',
                        type: 'integer',
                        isPrimary: true,
                        isNullable: false,
                    },
                    {
                        name: 'assigned_at',
                        type: 'timestamp',
                        default: 'CURRENT_TIMESTAMP',
                        isNullable: false,
                    },
                ],
            }),
            true
        );

        // Add foreign key constraints
        await queryRunner.createForeignKey('feature_user', new TableForeignKey({
            columnNames: ['feature_id'],
            referencedColumnNames: ['feature_id'],
            referencedTableName: 'features',
            onDelete: 'CASCADE',
            onUpdate: 'CASCADE',
            name: 'FK_feature_user_feature'
        }));

        await queryRunner.createForeignKey('feature_user', new TableForeignKey({
            columnNames: ['userId'],
            referencedColumnNames: ['userId'],
            referencedTableName: 'users',
            onDelete: 'CASCADE',
            onUpdate: 'CASCADE',
            name: 'FK_feature_user_user'
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropForeignKey('feature_user', 'FK_feature_user_feature');
        await queryRunner.dropForeignKey('feature_user', 'FK_feature_user_user');
        await queryRunner.dropTable('feature_user');
    }
}