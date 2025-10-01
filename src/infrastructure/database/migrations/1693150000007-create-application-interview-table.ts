import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class CreateApplicationInterviewTable1693150000007 implements MigrationInterface {
    name = 'CreateApplicationInterviewTable1693150000007'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(new Table({
            name: "application_interview",
            columns: [
                {
                    name: "id",
                    type: "integer",
                    isPrimary: true,
                    isGenerated: true,
                    generationStrategy: "increment"
                },
                {
                    name: "interview_id",
                    type: "integer"
                },
                {
                    name: "application_id",
                    type: "integer"
                },
                {
                    name: "created_at",
                    type: "timestamp",
                    default: "CURRENT_TIMESTAMP"
                }
            ]
        }), true);

        await queryRunner.createForeignKey("application_interview", new TableForeignKey({
            columnNames: ["interview_id"],
            referencedColumnNames: ["interview_id"],
            referencedTableName: "interview",
            onDelete: "CASCADE",
            onUpdate: "CASCADE",
            name: "FK_application_interview_interview"
        }));

        await queryRunner.createForeignKey("application_interview", new TableForeignKey({
            columnNames: ["application_id"],
            referencedColumnNames: ["application_id"],
            referencedTableName: "application",
            onDelete: "CASCADE",
            onUpdate: "CASCADE",
            name: "FK_application_interview_application"
        }));

        // Create unique constraint to prevent duplicate entries
        await queryRunner.query(`
            ALTER TABLE "application_interview" 
            ADD CONSTRAINT "UQ_application_interview" 
            UNIQUE ("interview_id", "application_id")
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "application_interview" DROP CONSTRAINT "UQ_application_interview"`);
        await queryRunner.dropForeignKey("application_interview", "FK_application_interview_application");
        await queryRunner.dropForeignKey("application_interview", "FK_application_interview_interview");
        await queryRunner.dropTable("application_interview");
    }
}