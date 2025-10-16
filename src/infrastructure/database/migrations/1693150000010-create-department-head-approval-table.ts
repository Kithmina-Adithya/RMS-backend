import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class CreateDepartmentHeadApprovalTable1693150000010 implements MigrationInterface {
    name = 'CreateDepartmentHeadApprovalTable1693150000010'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(new Table({
            name: "department_head_approval",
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

        await queryRunner.createForeignKey("department_head_approval", new TableForeignKey({
            columnNames: ["approver_id"],
            referencedColumnNames: ["id"],
            referencedTableName: "users",
            onDelete: "CASCADE",
            onUpdate: "CASCADE",
            name: "FK_department_head_approval_user"
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropForeignKey("department_head_approval", "FK_department_head_approval_user");
        await queryRunner.dropTable("department_head_approval");
    }
}
