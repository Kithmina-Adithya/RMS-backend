import { MigrationInterface, QueryRunner, Table } from "typeorm";

export class CreateCandidatesTable1693150000001 implements MigrationInterface {
    name = 'CreateCandidatesTable1693150000001'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(new Table({
            name: "candidates",
            columns: [
                {
                    name: "candidate_id",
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
                    name: "email",
                    type: "varchar",
                    length: "255",
                    isUnique: true
                },
                {
                    name: "password",
                    type: "varchar",
                    length: "255"
                },
                {
                    name: "phone_number",
                    type: "varchar",
                    length: "20",
                    isNullable: true
                },
                {
                    name: "linkedIn_link",
                    type: "text",
                    isNullable: true
                },
                {
                    name: "github_link",
                    type: "text",
                    isNullable: true
                },
                {
                    name: "portfolio_link",
                    type: "text",
                    isNullable: true
                },
                {
                    name: "join_date",
                    type: "date",
                    isNullable: true
                },
                {
                    name: "status",
                    type: "varchar",
                    length: "50",
                    default: "'Active'"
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
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable("candidates");
    }
}