import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class CreateUserFeedbackTable1693150000011 implements MigrationInterface {
    name = 'CreateUserFeedbackTable1693150000011'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(new Table({
            name: "user_feedback",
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
                    name: "feedback_id",
                    type: "integer"
                },
                {
                    name: "general_score",
                    type: "decimal",
                    precision: 5,
                    scale: 2,
                    isNullable: true
                },
                {
                    name: "comm_score",
                    type: "decimal",
                    precision: 5,
                    scale: 2,
                    isNullable: true
                },
                {
                    name: "comment",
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

        await queryRunner.createForeignKey("user_feedback", new TableForeignKey({
            columnNames: ["userId"],
            referencedColumnNames: ["userId"],
            referencedTableName: "users",
            onDelete: "CASCADE",
            onUpdate: "CASCADE",
            name: "FK_user_feedback_user"
        }));

        await queryRunner.createForeignKey("user_feedback", new TableForeignKey({
            columnNames: ["feedback_id"],
            referencedColumnNames: ["feedback_id"],
            referencedTableName: "feedback",
            onDelete: "CASCADE",
            onUpdate: "CASCADE",
            name: "FK_user_feedback_feedback"
        }));

        // Create unique constraint to prevent duplicate entries
        await queryRunner.query(`
            ALTER TABLE "user_feedback" 
            ADD CONSTRAINT "UQ_user_feedback" 
            UNIQUE ("userId", "feedback_id")
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_feedback" DROP CONSTRAINT "UQ_user_feedback"`);
        await queryRunner.dropForeignKey("user_feedback", "FK_user_feedback_feedback");
        await queryRunner.dropForeignKey("user_feedback", "FK_user_feedback_user");
        await queryRunner.dropTable("user_feedback");
    }
}