import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class CreateInterviewTable1693150000005 implements MigrationInterface {
    name = 'CreateInterviewTable1693150000005'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(new Table({
            name: "interview",
            columns: [
                {
                    name: "interview_id",
                    type: "integer",
                    isPrimary: true,
                    isGenerated: true,
                    generationStrategy: "increment"
                },
                {
                    name: "interview_process_id",
                    type: "integer"
                },
                {
                    name: "date",
                    type: "date"
                },
                {
                    name: "time_slot",
                    type: "varchar",
                    length: "50"
                },
                {
                    name: "meeting_URL",
                    type: "text",
                    isNullable: true
                },
                {
                    name: "details",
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
                }
            ]
        }), true);

        await queryRunner.createForeignKey("interview", new TableForeignKey({
            columnNames: ["interview_process_id"],
            referencedColumnNames: ["interview_process_id"],
            referencedTableName: "interview_process",
            onDelete: "CASCADE",
            onUpdate: "CASCADE",
            name: "FK_interview_interview_process"
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropForeignKey("interview", "FK_interview_interview_process");
        await queryRunner.dropTable("interview");
    }
}