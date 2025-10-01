import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class CreateInterviewStatusTable1693150000006 implements MigrationInterface {
    name = 'CreateInterviewStatusTable1693150000006'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(new Table({
            name: "interview_status",
            columns: [
                {
                    name: "interview_status_id",
                    type: "integer",
                    isPrimary: true,
                    isGenerated: true,
                    generationStrategy: "increment"
                },
                {
                    name: "application_id",
                    type: "integer"
                },
                {
                    name: "interview_id",
                    type: "integer"
                },
                {
                    name: "status",
                    type: "varchar",
                    length: "50",
                    default: "'Scheduled'"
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

        await queryRunner.createForeignKey("interview_status", new TableForeignKey({
            columnNames: ["application_id"],
            referencedColumnNames: ["application_id"],
            referencedTableName: "application",
            onDelete: "CASCADE",
            onUpdate: "CASCADE",
            name: "FK_interview_status_application"
        }));

        await queryRunner.createForeignKey("interview_status", new TableForeignKey({
            columnNames: ["interview_id"],
            referencedColumnNames: ["interview_id"],
            referencedTableName: "interview",
            onDelete: "CASCADE",
            onUpdate: "CASCADE",
            name: "FK_interview_status_interview"
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropForeignKey("interview_status", "FK_interview_status_interview");
        await queryRunner.dropForeignKey("interview_status", "FK_interview_status_application");
        await queryRunner.dropTable("interview_status");
    }
}