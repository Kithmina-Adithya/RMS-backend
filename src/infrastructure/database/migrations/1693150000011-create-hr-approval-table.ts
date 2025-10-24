import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class CreateHrApprovalTable1693150000011 implements MigrationInterface {
    name = 'CreateHrApprovalTable1693150000011'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(new Table({
            name: "hr_approval",
            columns: [
                {
                    name: "approval_id",
                    type: "integer",
                    isPrimary: true,
                    isGenerated: true,
                    generationStrategy: "increment"
                },
                {
                    name: "approver_id",
                    type: "integer"
                },
                {
                    name: "status",
                    type: "varchar",
                    length: "50",
                    default: "'Pending'"
                },
                {
                    name: "comments",
                    type: "text",
                    isNullable: true
                },
                {
                    name: "approved_at",
                    type: "timestamp",
                    isNullable: true
                },
                {
                    name: "created_at",
                    type: "timestamp",
                    default: "CURRENT_TIMESTAMP"
                },
                {
                    name: "updated_at",
                    type: "timestamp",
                    default: "CURRENT_TIMESTAMP",
                    onUpdate: "CURRENT_TIMESTAMP"
                }
            ]
        }), true);

        await queryRunner.createForeignKey("hr_approval", new TableForeignKey({
            columnNames: ["approver_id"],
            referencedColumnNames: ["id"],
            referencedTableName: "users",
            onDelete: "CASCADE",
            onUpdate: "CASCADE",
            name: "FK_hr_approval_user"
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropForeignKey("hr_approval", "FK_hr_approval_user");
        await queryRunner.dropTable("hr_approval");
    }
}
