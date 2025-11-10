import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class CreateJobProfilesTable1691500000000 implements MigrationInterface {
    name = 'CreateJobProfilesTable1691500000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(new Table({
            name: "job_profiles",
            columns: [
                {
                    name: "job_profile_id",
                    type: "integer",
                    isPrimary: true,
                    isGenerated: true,
                    generationStrategy: "increment"
                },
                {
                    name: "job_profile_title",
                    type: "varchar",
                    length: "150"
                },
                {
                    name: "department_id",
                    type: "integer"
                },
                {
                    name: "description",
                    type: "text",
                    isNullable: true
                },
                {
                    name: "requirements",
                    type: "text",
                    isNullable: true
                },
                {
                    name: "skills",
                    type: "text",
                    isNullable: true
                },
                {
                    name: "values",
                    type: "text",
                    isNullable: true
                },
                {
                    name: "knowledge",
                    type: "text",
                    isNullable: true
                },
                {
                    name: "experience",
                    type: "text",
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
                },
                {
                    name: "carder_amount",
                    type: "integer",
                    isNullable: true
                },
                {
                    name: "reporting_job_id",
                    type: "integer",
                    isNullable: true
                },
                {
                    name: "status",
                    type: "varchar",
                    length: "20",
                    default: "'Draft'"
                },
                {
                    name: "rejection_reason",
                    type: "text",
                    isNullable: true
                },
                {
                    name: "certifications",
                    type: "text",
                    isNullable: true
                }
            ]
        }), true);

        // Add foreign key to departments
        await queryRunner.createForeignKey("job_profiles", new TableForeignKey({
            columnNames: ["department_id"],
            referencedColumnNames: ["department_id"],
            referencedTableName: "departments",
            onDelete: "RESTRICT",
            onUpdate: "CASCADE",
            name: "FK_job_profiles_department"
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropForeignKey("job_profiles", "FK_job_profiles_department");
        await queryRunner.dropTable("job_profiles");
    }
}