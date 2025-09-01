// File: 1692600000000-insert-admin-job-profile-data.ts
import { MigrationInterface, QueryRunner } from "typeorm";

export class InsertAdminJobProfileData1692600000000 implements MigrationInterface {
    name = 'InsertAdminJobProfileData1692600000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Get the department_id for IT department 
        const departmentResult = await queryRunner.query(`
            SELECT department_id FROM departments WHERE department_name = 'Information Technology' LIMIT 1
        `);
        
        const department_id = departmentResult[0]?.department_id;

        if (!department_id) {
            throw new Error('Information Technology Department not found. Please run the department migration first.');
        }

        // Insert admin job profile
        await queryRunner.query(`
            INSERT INTO job_profiles (
                job_title,
                department_id,
                designation,
                skills,
                values,
                knowledge,
                experience,
                approved_by,
                is_approved,
                created_at,
                updated_at
            ) VALUES (
                'System Administrator',
                $1,
                'Senior Administrator',
                'System Administration, Database Management, Network Configuration, Security Management, Cloud Infrastructure (AWS/Azure), Linux/Windows Server Management, Docker, Kubernetes, Monitoring & Logging, Backup & Recovery, Scripting (Python/Bash), Infrastructure as Code',
                'Integrity, Accountability, Continuous Learning, Problem-Solving, Attention to Detail, Team Collaboration, Security-First Mindset, Customer Service Orientation',
                'IT Infrastructure, Database Systems (PostgreSQL, MySQL), Operating Systems (Linux, Windows), Virtualization Technologies, Cloud Platforms, Security Protocols, Network Protocols, System Monitoring Tools, Backup Solutions, Compliance Standards (ISO 27001, SOC 2)',
                '5+ years in system administration, 3+ years with cloud platforms, Experience with enterprise-level infrastructure, Database administration experience, Security incident response experience, Project management experience preferred',
                NULL,
                true,
                CURRENT_TIMESTAMP,
                CURRENT_TIMESTAMP
            )
        `, [department_id]);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Remove the inserted job profiles
        await queryRunner.query(`
            DELETE FROM job_profiles 
            WHERE job_title IN ('System Administrator')
            AND department_id IN (
                SELECT department_id FROM departments WHERE department_name = 'Information Technology'
            )
        `);
    }
}