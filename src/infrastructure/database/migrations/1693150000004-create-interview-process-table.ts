import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class CreateInterviewProcessTable1693150000004 implements MigrationInterface {
    name = 'CreateInterviewProcessTable1693150000004'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(new Table({
            name: "interview_process",
            columns: [
                {
                    name: "interview_process_id",
                    type: "integer",
                    isPrimary: true,
                    isGenerated: true,
                    generationStrategy: "increment"
                },
                {
                    name: "name",
                    type: "varchar",
                    length: "255"
                },
                {
                    name: "vacancy_id",
                    type: "integer"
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

        await queryRunner.createForeignKey("interview_process", new TableForeignKey({
            columnNames: ["vacancy_id"],
            referencedColumnNames: ["vacancy_id"],
            referencedTableName: "vacancy",
            onDelete: "CASCADE",
            onUpdate: "CASCADE",
            name: "FK_interview_process_vacancy"
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropForeignKey("interview_process", "FK_interview_process_vacancy");
        await queryRunner.dropTable("interview_process");
    }
}