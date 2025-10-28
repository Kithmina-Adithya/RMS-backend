import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class CreateNotificationsTable1692650000017 implements MigrationInterface {
    name = 'CreateNotificationsTable1693150000017'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: "notifications",
                columns: [
                    {
                        name: "id",
                        type: "integer",
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: "increment",
                    },
                    {
                        name: "user_id",
                        type: "integer",
                        isNullable: false,
                    },
                    {
                        name: "message",
                        type: "text",
                        isNullable: false,
                    },
                    {
                        name: "is_read",
                        type: "boolean",
                        default: false,
                        isNullable: false,
                    },
                    {
                        name: "createdAt",
                        type: "timestamp",
                        default: "CURRENT_TIMESTAMP",
                        isNullable: false,
                    },
                    {
                        name: "updatedAt",
                        type: "timestamp",
                        default: "CURRENT_TIMESTAMP",
                        onUpdate: "CURRENT_TIMESTAMP",
                        isNullable: false,
                    },
                ],
            }),
            true
        );

        // Add foreign key to users
        await queryRunner.createForeignKey("notifications", new TableForeignKey({
            columnNames: ["user_id"],
            referencedColumnNames: ["id"],
            referencedTableName: "users",
            onDelete: "CASCADE",
            onUpdate: "CASCADE",
            name: "FK_notifications_user"
        }));

        // Create index for faster queries
        await queryRunner.query(`
            CREATE INDEX idx_notifications_user_id ON notifications(user_id);
        `);

        await queryRunner.query(`
            CREATE INDEX idx_notifications_is_read ON notifications(is_read);
        `);

        await queryRunner.query(`
            CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX idx_notifications_user_read;`);
        await queryRunner.query(`DROP INDEX idx_notifications_is_read;`);
        await queryRunner.query(`DROP INDEX idx_notifications_user_id;`);
        await queryRunner.dropForeignKey("notifications", "FK_notifications_user");
        await queryRunner.dropTable("notifications");
    }
}