import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class CreateVacancyTable1693150000002 implements MigrationInterface {
    name = 'CreateVacancyTable1693150000002'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(new Table({
            name: "vacancy",
            columns: [
                {
                    name: "vacancy_id",
                    type: "integer",
                    isPrimary: true,
                    isGenerated: true,
                    generationStrategy: "increment"
                },
                {
                    name: "job_profile_id",
                    type: "integer"
                },
                {
                    name: "start_date",
                    type: "date"
                },
                {
                    name: "end_date",
                    type: "date"
                },
                {
                    name: "count",
                    type: "integer"
                },
                {
                    name: "status",
                    type: "varchar",
                    length: "50",
                    default: "'Open'"
                },
                {
                    name: "job_type",
                    type: "varchar",
                    length: "255"
                },
                {
                    name: "additional_details",
                    type: "varchar",
                    length: "255",
                    isNullable: true
                },
                {
                    name: "work_location_type",
                    type: "varchar",
                    length: "50",
                    default: "'On-site'"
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

        await queryRunner.createForeignKey("vacancy", new TableForeignKey({
            columnNames: ["job_profile_id"],
            referencedColumnNames: ["job_profile_id"],
            referencedTableName: "job_profiles",
            onDelete: "RESTRICT",
            onUpdate: "CASCADE",
            name: "FK_vacancy_job_profile"
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropForeignKey("vacancy", "FK_vacancy_job_profile");
        await queryRunner.dropTable("vacancy");
    }
}