import { MigrationInterface, QueryRunner, Table, TableForeignKey, Index } from 'typeorm';

export class CreateActivityLogsTable1692500000000 implements MigrationInterface {
    name = 'CreateActivityLogsTable1692500000000';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: 'activitylogs',
                columns: [
                    {
                        name: 'loggedId',
                        type: 'integer',
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: 'increment',
                    },
                    {
                        name: 'userId',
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
            'activitylogs',
            new TableForeignKey({
                columnNames: ['userId'],
                referencedColumnNames: ['userId'],
                referencedTableName: 'users',
                onDelete: 'CASCADE',
                onUpdate: 'CASCADE',
                name: 'FK_activity_logs_user',
            }),
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropForeignKey('activitylogs', 'FK_activity_logs_user');
        await queryRunner.dropIndex('activitylogs', 'IDX_ACTIVITY_LOGS_USER_ID');
        await queryRunner.dropIndex('activitylogs', 'IDX_ACTIVITY_LOGS_ACTION');
        await queryRunner.dropTable('activitylogs');
    }
}