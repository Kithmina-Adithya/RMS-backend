import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class CreateInterviewUserTable1693150000008 implements MigrationInterface {
    name = 'CreateInterviewUserTable1693150000008'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(new Table({
            name: "interview_user",
            columns: [
                {
                    name: "id",
                    type: "integer",
                    isPrimary: true,
                    isGenerated: true,
                    generationStrategy: "increment"
                },
                {
                    name: "userId",
                    type: "integer"
                },
                {
                    name: "interview_id",
                    type: "integer"
                },
                {
                    name: "created_at",
                    type: "timestamp",
                    default: "CURRENT_TIMESTAMP"
                },
                {
                    name: "basic_qualifications_feedback",
                    type: "integer",
                    isNullable: true
                },
                {
                    name: "status",
                    type: "varchar",
                    length: "50",
                    default: "'pending'"
                },
                {
                    name: "comment",
                    type: "text",
                    isNullable: true
                },
                {
                    name: "additional_qualifications_feedback",
                    type: "integer",
                    isNullable: true
                },
                {
                    name: "additional_experience_feedback",
                    type: "integer",
                    isNullable: true
                },
                {
                    name: "achievements_feedback",
                    type: "integer",
                    isNullable: true
                },
                {
                    name: "performance_feedback",
                    type: "integer",
                    isNullable: true
                },
                {
                    name: "overall_feedback",
                    type: "varchar",
                    length: "255",
                    isNullable: true
                }
            ]
        }), true);

        await queryRunner.createForeignKey("interview_user", new TableForeignKey({
            columnNames: ["userId"],
            referencedColumnNames: ["id"],
            referencedTableName: "users",
            onDelete: "CASCADE",
            onUpdate: "CASCADE",
            name: "FK_interview_user_user"
        }));

        await queryRunner.createForeignKey("interview_user", new TableForeignKey({
            columnNames: ["interview_id"],
            referencedColumnNames: ["interview_id"],
            referencedTableName: "interview",
            onDelete: "CASCADE",
            onUpdate: "CASCADE",
            name: "FK_interview_user_interview"
        }));

        // Create unique constraint to prevent duplicate entries
        await queryRunner.query(`
            ALTER TABLE "interview_user" 
            ADD CONSTRAINT "UQ_interview_user" 
            UNIQUE ("userId", "interview_id")
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "interview_user" DROP CONSTRAINT "UQ_interview_user"`);
        await queryRunner.dropForeignKey("interview_user", "FK_interview_user_interview");
        await queryRunner.dropForeignKey("interview_user", "FK_interview_user_user");
        await queryRunner.dropTable("interview_user");
    }
}