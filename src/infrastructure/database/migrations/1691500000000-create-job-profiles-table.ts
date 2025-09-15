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
                    name: "job_title",
                    type: "varchar",
                    length: "150"
                },
                {
                    name: "department_id",
                    type: "integer"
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
                    name: "approved_by",
                    type: "integer",
                    isNullable: true
                },
                {
                    name: "is_approved",
                    type: "boolean",
                    default: false
                },
                {
                    name: "is_active",
                    type: "boolean",
                    default: true
                },
                {
                    name: "pdf_file_path",
                    type: "text",
                    isNullable: true
                },
                {
                    name: "pdf_file_name",
                    type: "varchar",
                    length: "255",
                },
                {
                    name: "cloudinary_public_id",
                    type: "varchar",
                    length: "255",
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