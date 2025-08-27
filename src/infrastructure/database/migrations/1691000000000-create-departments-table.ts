// File: 1691000000000-create-departments-table.ts
import { MigrationInterface, QueryRunner, Table } from "typeorm";

export class CreateDepartmentsTable1691000000000 implements MigrationInterface {
    name = 'CreateDepartmentsTable1691000000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(new Table({
            name: "departments",
            columns: [
                {
                    name: "department_id",
                    type: "integer",
                    isPrimary: true,
                    isGenerated: true,
                    generationStrategy: "increment"
                },
                {
                    name: "department_name",
                    type: "varchar",
                    length: "100",
                    isUnique: true
                },
                {
                    name: "is_active",
                    type: "boolean",
                    default: true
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
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable("departments");
    }
}