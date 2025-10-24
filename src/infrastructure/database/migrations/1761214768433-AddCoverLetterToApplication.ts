import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCoverLetterToApplication1761214768433 implements MigrationInterface {
    name = 'AddCoverLetterToApplication1761214768433'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "department_head_approval" DROP CONSTRAINT "fk_department_head_approval_user"`);
        await queryRunner.query(`ALTER TABLE "hr_approval" DROP CONSTRAINT "fk_hr_approval_user"`);
        await queryRunner.query(`ALTER TABLE "application" DROP CONSTRAINT "fk_application_department_head_approval"`);
        await queryRunner.query(`ALTER TABLE "application" DROP CONSTRAINT "fk_application_hr_approval"`);
        await queryRunner.query(`ALTER TABLE "candidates" DROP COLUMN "github_link"`);
        await queryRunner.query(`ALTER TABLE "candidates" DROP COLUMN "portfolio_link"`);
        await queryRunner.query(`ALTER TABLE "candidates" DROP COLUMN "linkedin_link"`);
        await queryRunner.query(`ALTER TABLE "vacancy" DROP COLUMN "job_type"`);
        await queryRunner.query(`ALTER TABLE "vacancy" DROP COLUMN "additional_details"`);
        await queryRunner.query(`ALTER TABLE "application" ADD "cover_letter" text`);
        await queryRunner.query(`CREATE SEQUENCE IF NOT EXISTS "department_head_approval_approval_id_seq" OWNED BY "department_head_approval"."approval_id"`);
        await queryRunner.query(`ALTER TABLE "department_head_approval" ALTER COLUMN "approval_id" SET DEFAULT nextval('"department_head_approval_approval_id_seq"')`);
        await queryRunner.query(`ALTER TABLE "department_head_approval" ALTER COLUMN "status" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "department_head_approval" ALTER COLUMN "created_at" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "department_head_approval" ALTER COLUMN "created_at" SET DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "department_head_approval" ALTER COLUMN "updated_at" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "department_head_approval" ALTER COLUMN "updated_at" SET DEFAULT now()`);
        await queryRunner.query(`CREATE SEQUENCE IF NOT EXISTS "hr_approval_approval_id_seq" OWNED BY "hr_approval"."approval_id"`);
        await queryRunner.query(`ALTER TABLE "hr_approval" ALTER COLUMN "approval_id" SET DEFAULT nextval('"hr_approval_approval_id_seq"')`);
        await queryRunner.query(`ALTER TABLE "hr_approval" ALTER COLUMN "status" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "hr_approval" ALTER COLUMN "created_at" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "hr_approval" ALTER COLUMN "created_at" SET DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "hr_approval" ALTER COLUMN "updated_at" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "hr_approval" ALTER COLUMN "updated_at" SET DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "job_profiles" ALTER COLUMN "status" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "department_head_approval" ADD CONSTRAINT "FK_3fecc04c84bbab336702feb1e5e" FOREIGN KEY ("approver_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "hr_approval" ADD CONSTRAINT "FK_4e8847b083e8f676c0c68a386e9" FOREIGN KEY ("approver_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "application" ADD CONSTRAINT "FK_ae40610641881f9d6f858855a75" FOREIGN KEY ("department_head_approval_id") REFERENCES "department_head_approval"("approval_id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "application" ADD CONSTRAINT "FK_7924858ef70f547b9e3982e1588" FOREIGN KEY ("hr_approval_id") REFERENCES "hr_approval"("approval_id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "application" DROP CONSTRAINT "FK_7924858ef70f547b9e3982e1588"`);
        await queryRunner.query(`ALTER TABLE "application" DROP CONSTRAINT "FK_ae40610641881f9d6f858855a75"`);
        await queryRunner.query(`ALTER TABLE "hr_approval" DROP CONSTRAINT "FK_4e8847b083e8f676c0c68a386e9"`);
        await queryRunner.query(`ALTER TABLE "department_head_approval" DROP CONSTRAINT "FK_3fecc04c84bbab336702feb1e5e"`);
        await queryRunner.query(`ALTER TABLE "job_profiles" ALTER COLUMN "status" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "hr_approval" ALTER COLUMN "updated_at" SET DEFAULT CURRENT_TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "hr_approval" ALTER COLUMN "updated_at" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "hr_approval" ALTER COLUMN "created_at" SET DEFAULT CURRENT_TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "hr_approval" ALTER COLUMN "created_at" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "hr_approval" ALTER COLUMN "status" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "hr_approval" ALTER COLUMN "approval_id" DROP DEFAULT`);
        await queryRunner.query(`DROP SEQUENCE "hr_approval_approval_id_seq"`);
        await queryRunner.query(`ALTER TABLE "department_head_approval" ALTER COLUMN "updated_at" SET DEFAULT CURRENT_TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "department_head_approval" ALTER COLUMN "updated_at" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "department_head_approval" ALTER COLUMN "created_at" SET DEFAULT CURRENT_TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "department_head_approval" ALTER COLUMN "created_at" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "department_head_approval" ALTER COLUMN "status" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "department_head_approval" ALTER COLUMN "approval_id" DROP DEFAULT`);
        await queryRunner.query(`DROP SEQUENCE "department_head_approval_approval_id_seq"`);
        await queryRunner.query(`ALTER TABLE "application" DROP COLUMN "cover_letter"`);
        await queryRunner.query(`ALTER TABLE "vacancy" ADD "additional_details" character varying(255)`);
        await queryRunner.query(`ALTER TABLE "vacancy" ADD "job_type" character varying(255)`);
        await queryRunner.query(`ALTER TABLE "candidates" ADD "linkedin_link" text`);
        await queryRunner.query(`ALTER TABLE "candidates" ADD "portfolio_link" text`);
        await queryRunner.query(`ALTER TABLE "candidates" ADD "github_link" text`);
        await queryRunner.query(`ALTER TABLE "application" ADD CONSTRAINT "fk_application_hr_approval" FOREIGN KEY ("hr_approval_id") REFERENCES "hr_approval"("approval_id") ON DELETE SET NULL ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "application" ADD CONSTRAINT "fk_application_department_head_approval" FOREIGN KEY ("department_head_approval_id") REFERENCES "department_head_approval"("approval_id") ON DELETE SET NULL ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "hr_approval" ADD CONSTRAINT "fk_hr_approval_user" FOREIGN KEY ("approver_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "department_head_approval" ADD CONSTRAINT "fk_department_head_approval_user" FOREIGN KEY ("approver_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    }

}
