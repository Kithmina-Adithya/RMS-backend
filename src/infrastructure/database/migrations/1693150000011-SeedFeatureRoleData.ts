import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedFeatureRoleAssociations1693150000011 implements MigrationInterface {
    name = 'SeedFeatureRoleAssociations1693150000011'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Add CM features to role 1 (Admin)
        await queryRunner.query(`
            INSERT INTO feature_role (feature_id, role_id) VALUES 
            ('UM001', 1),
            ('UM002', 1),
            ('UM003', 1),
            ('UM004', 1),
            ('UM005', 1),
            ('UM006', 1),
            ('DM001', 1),
            ('DM002', 1),
            ('DM003', 1),
            ('DM004', 1),
            ('SM001', 1),
            ('JP001', 1),
            ('JP002', 1),
            ('JP003', 1),
            ('JP004', 1),
            ('JP005', 1),
            ('JP006', 1),
            ('JP007', 1),
            ('JP008', 1),
            ('JP009', 1),
            ('JP010', 1),
            ('VM001', 1),
            ('VM002', 1),
            ('VM003', 1),
            ('VM004', 1),
            ('VM005', 1),
            ('VM006', 1),
            ('VM007', 1),
            ('VM008', 1),
            ('VM009', 1)
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Remove all seeded associations
        await queryRunner.query(`
            DELETE FROM feature_role WHERE 
            (feature_id, role_id) IN (
                ('UM001', 1),
                ('UM002', 1),
                ('UM003', 1),
                ('UM004', 1),
                ('UM005', 1),
                ('UM006', 1),
                ('DM001', 1),
                ('DM002', 1),
                ('DM003', 1),
                ('DM004', 1),
                ('SM001', 1),
                ('JP001', 1),
                ('JP002', 1),
                ('JP003', 1),
                ('JP004', 1),
                ('JP005', 1),
                ('JP006', 1),
                ('JP007', 1),
                ('JP008', 1),
                ('JP009', 1),
                ('JP010', 1),
                ('VM001', 1),
                ('VM002', 1),
                ('VM003', 1),
                ('VM004', 1),
                ('VM005', 1),
                ('VM006', 1),
                ('VM007', 1),
                ('VM008', 1),
                ('VM009', 1)
        `);
    }
}