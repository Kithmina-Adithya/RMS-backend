import { MigrationInterface, QueryRunner, Table } from "typeorm";

export class CreateRolesTable1692000000000 implements MigrationInterface {
    name = 'CreateRolesTable1692000000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: "roles",
                columns: [
                    {
                        name: "role_id",
                        type: "integer",
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: "increment",
                    },
                    {
                        name: "role_name",
                        type: "varchar",
                        length: "100",
                        isUnique: true,
                    },
                    {
                        name: "is_active",
                        type: "boolean",
                        default: true,
                    },
                    {
                        name: "createdAt",
                        type: "timestamp",
                        default: "CURRENT_TIMESTAMP",
                    },
                    {
                        name: "updatedAt",
                        type: "timestamp",
                        default: "CURRENT_TIMESTAMP",
                        onUpdate: "CURRENT_TIMESTAMP",
                    },
                ],
            }),
            true
        );

        // // Insert default roles
        // await queryRunner.query(`
        //     INSERT INTO roles (role_name, is_active) VALUES 
        //     ('Admin', true),
        //     ('HR', true),
        //     ('Department_Head', true),
        //     ('Department_User', true)
        // `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable("roles");
    }
}