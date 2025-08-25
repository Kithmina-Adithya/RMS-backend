import { MigrationInterface, QueryRunner } from "typeorm";

export class ModifyUsersPrimaryKey1700000000002 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        // Drop the existing table and recreate with custom primary key
        // WARNING: This will delete all existing data
        await queryRunner.query(`DROP TABLE IF EXISTS "users"`);
        
        await queryRunner.query(`
            CREATE TABLE "users" (
                "id" integer NOT NULL,
                "name" character varying(100) NOT NULL,
                "email" character varying(150) NOT NULL,
                "password" character varying(255) NOT NULL,
                "phone" character varying(20),
                "profile_picture_url" character varying(500),
                "is_active" boolean NOT NULL DEFAULT true,
                "role_id" integer,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_users" PRIMARY KEY ("id"),
                CONSTRAINT "UQ_users_email" UNIQUE ("email")
            )
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "users"`);
    }
}