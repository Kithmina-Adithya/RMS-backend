import * as bcrypt from 'bcrypt';
import { QueryRunner, MigrationInterface } from 'typeorm';

export class SeedAdminUser1692641000000 implements MigrationInterface {
    name = 'SeedAdminUser1692641000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Insert admin user with hashed password
        const hashedPassword = await bcrypt.hash('samoda123', 10);
        
        await queryRunner.query(`
            INSERT INTO users (
                name,
                email,
                password,
                profile_picture_url,
                is_active,
                role_id,
                job_profile_id
            ) VALUES (
                'Samoda Wijesooriya',
                'samodawijesooriya@gmail.com',
                '${hashedPassword}',
                NULL,
                true,
                1,
                NULL
            )
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Delete admin user
        await queryRunner.query(`
            DELETE FROM users 
            WHERE email = 'samodawijesooriya@gmail.com'
        `);
    }
}