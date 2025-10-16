import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class CreateApplicationTable1693150000003 implements MigrationInterface {
    name = 'CreateApplicationTable1693150000003'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(new Table({
            name: "application",
            columns: [
                {
                    name: "application_id",
                    type: "integer",
                    isPrimary: true,
                    isGenerated: true,
                    generationStrategy: "increment"
                },
                {
                    name: "candidate_id",
                    type: "integer"
                },
                {
                    name: "knowledge_score",
                    type: "decimal",
                    precision: 5,
                    scale: 2,
                    isNullable: true
                },
                {
                    name: "skill_score",
                    type: "decimal",
                    precision: 5,
                    scale: 2,
                    isNullable: true
                },
                {
                    name: "value_score",
                    type: "decimal",
                    precision: 5,
                    scale: 2,
                    isNullable: true
                },
                {
                    name: "experience_score",
                    type: "decimal",
                    precision: 5,
                    scale: 2,
                    isNullable: true
                },
                {
                    name: "certification_score",
                    type: "decimal",
                    precision: 5,
                    scale: 2,
                    isNullable: true
                },
                {
                    name: "AI_report_link",
                    type: "text",
                    isNullable: true
                },
                {
                    name: "CV_PDF_link",
                    type: "text",
                    isNullable: true
                },
                {
                    name: "job_profile_id",
                    type: "integer"
                },
                {
                    name: "vacancy_id",
                    type: "integer",
                    isNullable: true
                },
                {
                    name: "selector_id",
                    type: "integer",
                    isNullable: true
                },
                {
                    name: "status",
                    type: "varchar",
                    length: "50",
                    default: "'Pending'"
                },
                {
                    name: "department_head_approval_id",
                    type: "integer",
                    isNullable: true
                },
                {
                    name: "hr_approval_id",
                    type: "integer",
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

        await queryRunner.createForeignKey("application", new TableForeignKey({
            columnNames: ["candidate_id"],
            referencedColumnNames: ["candidate_id"],
            referencedTableName: "candidates",
            onDelete: "CASCADE",
            onUpdate: "CASCADE",
            name: "FK_application_candidate"
        }));

        await queryRunner.createForeignKey("application", new TableForeignKey({
            columnNames: ["job_profile_id"],
            referencedColumnNames: ["job_profile_id"],
            referencedTableName: "job_profiles",
            onDelete: "RESTRICT",
            onUpdate: "CASCADE",
            name: "FK_application_job_profile"
        }));

        await queryRunner.createForeignKey("application", new TableForeignKey({
            columnNames: ["vacancy_id"],
            referencedColumnNames: ["vacancy_id"],
            referencedTableName: "vacancy",
            onDelete: "RESTRICT",
            onUpdate: "CASCADE",
            name: "FK_application_vacancy"
        }));

        await queryRunner.createForeignKey("application", new TableForeignKey({
            columnNames: ["selector_id"],
            referencedColumnNames: ["id"],
            referencedTableName: "users",
            onDelete: "SET NULL",
            onUpdate: "CASCADE",
            name: "FK_application_selector"
        }));

        await queryRunner.createForeignKey("application", new TableForeignKey({
            columnNames: ["department_head_approval_id"],
            referencedColumnNames: ["approval_id"],
            referencedTableName: "department_head_approval",
            onDelete: "SET NULL",
            onUpdate: "CASCADE",
            name: "FK_application_department_head_approval"
        }));

        await queryRunner.createForeignKey("application", new TableForeignKey({
            columnNames: ["hr_approval_id"],
            referencedColumnNames: ["approval_id"],
            referencedTableName: "hr_approval",
            onDelete: "SET NULL",
            onUpdate: "CASCADE",
            name: "FK_application_hr_approval"
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropForeignKey("application", "FK_application_hr_approval");
        await queryRunner.dropForeignKey("application", "FK_application_department_head_approval");
        await queryRunner.dropForeignKey("application", "FK_application_selector");
        await queryRunner.dropForeignKey("application", "FK_application_vacancy");
        await queryRunner.dropForeignKey("application", "FK_application_job_profile");
        await queryRunner.dropForeignKey("application", "FK_application_candidate");
        await queryRunner.dropTable("application");
    }
}