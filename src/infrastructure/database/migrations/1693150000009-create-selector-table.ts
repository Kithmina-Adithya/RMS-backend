import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class CreateSelectorsTable1693150000009 implements MigrationInterface {
    name = 'CreateSelectorsTable1693150000009'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(new Table({
            name: "selectors",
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
                    name: "vacancy_id",
                    type: "integer"
                },
                {
                    name: "created_at",
                    type: "timestamp",
                    default: "CURRENT_TIMESTAMP"
                }
            ]
        }), true);

        await queryRunner.createForeignKey("selectors", new TableForeignKey({
            columnNames: ["userId"],
            referencedColumnNames: ["userId"],
            referencedTableName: "users",
            onDelete: "CASCADE",
            onUpdate: "CASCADE",
            name: "FK_selectors_user"
        }));

        await queryRunner.createForeignKey("selectors", new TableForeignKey({
            columnNames: ["vacancy_id"],
            referencedColumnNames: ["vacancy_id"],
            referencedTableName: "vacancy",
            onDelete: "CASCADE",
            onUpdate: "CASCADE",
            name: "FK_selectors_vacancy"
        }));

        // Create unique constraint to prevent duplicate entries
        await queryRunner.query(`
            ALTER TABLE "selectors" 
            ADD CONSTRAINT "UQ_selectors" 
            UNIQUE ("userId", "vacancy_id")
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "selectors" DROP CONSTRAINT "UQ_selectors"`);
        await queryRunner.dropForeignKey("selectors", "FK_selectors_vacancy");
        await queryRunner.dropForeignKey("selectors", "FK_selectors_user");
        await queryRunner.dropTable("selectors");
    }
}