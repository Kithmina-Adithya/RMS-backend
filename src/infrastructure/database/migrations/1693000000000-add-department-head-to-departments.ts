import { MigrationInterface, QueryRunner, TableColumn, TableForeignKey } from "typeorm";

export class AddDepartmentHeadToDepartments1693000000000 implements MigrationInterface {
    name = 'AddDepartmentHeadToDepartments1693000000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Add department_head_id column
        await queryRunner.addColumn("departments", new TableColumn({
            name: "department_head_id",
            type: "integer",
            isNullable: true
        }));

        // Add foreign key constraint
        await queryRunner.createForeignKey("departments", new TableForeignKey({
            columnNames: ["department_head_id"],
            referencedColumnNames: ["userId"],
            referencedTableName: "users",
            onDelete: "SET NULL",
            onUpdate: "CASCADE",
            name: "FK_departments_head_user"
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Drop foreign key first
        await queryRunner.dropForeignKey("departments", "FK_departments_head_user");
        
        // Drop the column
        await queryRunner.dropColumn("departments", "department_head_id");
    }
}