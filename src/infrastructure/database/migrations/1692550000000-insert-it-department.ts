// File: 1692550000000-insert-it-department.ts
import { MigrationInterface, QueryRunner } from "typeorm";

export class InsertItDepartment1692550000000 implements MigrationInterface {
    name = 'InsertItDepartment1692550000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Insert Information Technology department
        await queryRunner.query(`
            INSERT INTO departments (department_name, is_active, created_at, updated_at) 
            VALUES ('Information Technology', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Remove the inserted departments
        await queryRunner.query(`
            DELETE FROM departments 
            WHERE department_name IN (
                'Information Technology'
            )
        `);
    }
}