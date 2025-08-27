import { MigrationInterface, QueryRunner, Table, TableForeignKey, Index } from 'typeorm';

export class CreateActivityLogsTable1692500000000 implements MigrationInterface {
    name = 'CreateActivityLogsTable1692500000000';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: 'activity_logs',
                columns: [
                    {
                        name: 'log_id',
                        type: 'integer',
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: 'increment',
                    },
                    {
                        name: 'user_id',
                        type: 'integer',
                        isNullable: false,
                    },
                    {
                        name: 'action',
                        type: 'varchar',
                        length: '255',
                        isNullable: false,
                    },
                    {
                        name: 'timestamp',
                        type: 'timestamp',
                        default: 'CURRENT_TIMESTAMP',
                        isNullable: false,
                    },
                ],
            }),
            true,
        );

        // Create foreign key constraint
        await queryRunner.createForeignKey(
            'activity_logs',
            new TableForeignKey({
                columnNames: ['user_id'],
                referencedColumnNames: ['id'],
                referencedTableName: 'users',
                onDelete: 'CASCADE',
                onUpdate: 'CASCADE',
                name: 'FK_activity_logs_user',
            }),
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropForeignKey('activity_logs', 'FK_activity_logs_user');
        await queryRunner.dropIndex('activity_logs', 'IDX_ACTIVITY_LOGS_USER_ID');
        await queryRunner.dropIndex('activity_logs', 'IDX_ACTIVITY_LOGS_ACTION');
        await queryRunner.dropTable('activity_logs');
    }
}