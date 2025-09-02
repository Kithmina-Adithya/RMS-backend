import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class CreateUsersTable1692300000000 implements MigrationInterface {
    name = 'CreateUsersTable1692300000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: "users",
                columns: [
                    {
                        name: "id",
                        type: "integer",
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: "increment",
                    },
                    {
                        name: "name",
                        type: "varchar",
                        length: "100",
                        isNullable: false,
                    },
                    {
                        name: "email",
                        type: "varchar",
                        length: "150",
                        isUnique: true,
                        isNullable: false,
                    },
                    {
                        name: "password",
                        type: "varchar",
                        length: "255",
                        isNullable: false,
                    },
                    {
                        name: "profile_picture_url",
                        type: "varchar",
                        length: "500",
                        isNullable: true,
                    },
                    {
                        name: "is_active",
                        type: "boolean",
                        default: true,
                        isNullable: false,
                    },
                    {
                        name: "role_id",
                        type: "integer",
                        isNullable: true,
                    },
                    {
                        name: "job_profile_id",
                        type: "integer",
                        isNullable: true
                    },
                    {
                        name: "createdAt",
                        type: "timestamp",
                        default: "CURRENT_TIMESTAMP",
                        isNullable: false,
                    },
                    {
                        name: "updatedAt",
                        type: "timestamp",
                        default: "CURRENT_TIMESTAMP",
                        onUpdate: "CURRENT_TIMESTAMP",
                        isNullable: false,
                    },
                ],
            }),
            true
        );

        // add admin manually
        // INSERT INTO users (
        //     name,
        //     email,
        //     password,
        //     profile_picture_url,
        //     is_active,
        //     role_id,
        //     job_profile_id
        // ) VALUES (
        //     'Samoda Wijesooriya',
        //     'samodawijesooriya@gmail.com',
        //     'samoda123',
        //     'https://example.com/profile.jpg',
        //     true,
        //     1,
        //     1
        // );

        // Add foreign key to roles
        await queryRunner.createForeignKey("users", new TableForeignKey({
            columnNames: ["role_id"],
            referencedColumnNames: ["role_id"],
            referencedTableName: "roles",
            onDelete: "SET NULL",
            onUpdate: "CASCADE",
            name: "FK_users_role"
        }));

        // Add foreign key to job_profiles
        await queryRunner.createForeignKey("users", new TableForeignKey({
            columnNames: ["job_profile_id"],
            referencedColumnNames: ["job_profile_id"],
            referencedTableName: "job_profiles",
            onDelete: "SET NULL",
            onUpdate: "CASCADE",
            name: "FK_users_job_profile"
        }));
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropForeignKey("users", "FK_users_role");
        await queryRunner.dropForeignKey("users", "FK_users_job_profile");
        await queryRunner.dropTable("users");
    }
}