import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class CreateFeedbackTable1693150000010 implements MigrationInterface {
    name = 'CreateFeedbackTable1693150000010'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(new Table({
            name: "feedback",
            columns: [
                {
                    name: "feedback_id",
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
                    default: "'Pending'"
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

        await queryRunner.createForeignKey("feedback", new TableForeignKey({
            columnNames: ["application_id"],
            referencedColumnNames: ["application_id"],
            referencedTableName: "application",
            onDelete: "CASCADE",
            onUpdate: "CASCADE",
            name: "FK_feedback_application"
        }));

        await queryRunner.createForeignKey("feedback", new TableForeignKey({
            columnNames: ["interview_id"],
            referencedColumnNames: ["interview_id"],
            referencedTableName: "interview",
            onDelete: "CASCADE",
            onUpdate: "CASCADE",
            name: "FK_feedback_interview"
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropForeignKey("feedback", "FK_feedback_interview");
        await queryRunner.dropForeignKey("feedback", "FK_feedback_application");
        await queryRunner.dropTable("feedback");
    }
}