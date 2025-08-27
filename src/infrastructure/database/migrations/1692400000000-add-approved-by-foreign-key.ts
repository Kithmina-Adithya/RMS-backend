import { MigrationInterface, QueryRunner, TableForeignKey } from "typeorm";

export class AddApprovedByForeignKey1692400000000 implements MigrationInterface {
    name = 'AddApprovedByForeignKey1692400000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Add foreign key to users for approved_by in job_profiles
        await queryRunner.createForeignKey("job_profiles", new TableForeignKey({
            columnNames: ["approved_by"],
            referencedColumnNames: ["id"],
            referencedTableName: "users",
            onDelete: "SET NULL",
            onUpdate: "CASCADE",
            name: "FK_job_profiles_approved_by"
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropForeignKey("job_profiles", "FK_job_profiles_approved_by");
    }
}