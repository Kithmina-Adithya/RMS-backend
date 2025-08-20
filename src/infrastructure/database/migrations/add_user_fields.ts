import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

export class AddUserFields1700000000001 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.addColumns("users", [
            new TableColumn({
                name: "phone",
                type: "varchar",
                length: "20",
                isNullable: true,
            }),
            new TableColumn({
                name: "profile_picture_url",
                type: "varchar",
                length: "500",
                isNullable: true,
            }),
            new TableColumn({
                name: "is_active",
                type: "boolean",
                default: true,
            }),
            new TableColumn({
                name: "role_id",
                type: "integer",
                isNullable: true,
            }),
        ]);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropColumns("users", ["phone", "profile_picture_url", "is_active", "role_id"]);
    }
}