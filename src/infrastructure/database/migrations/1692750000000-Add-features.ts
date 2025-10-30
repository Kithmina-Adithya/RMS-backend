import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddNewFeatures1692750000000 implements MigrationInterface {
    name = 'AddNewFeatures1692750000000'
    
    public async up(queryRunner: QueryRunner): Promise<void> {
        // Insert new features
        await queryRunner.query(`
            INSERT INTO features (feature_id, feature_name, is_active) VALUES
            ('UM001', 'View User', true),
            ('UM002', 'Add User', true),
            ('UM003', 'Edit User', true),
            ('UM004', 'Active/ deactive User', true),
            ('UM005', 'Customize Features', true),
            ('UM006', 'Reset Password', true),
            ('DM001', 'View Department', true),
            ('DM002', 'Add Department', true),
            ('DM003', 'Edit Department', true),
            ('DM004', 'Activate/ Deactivate Department', true),
            ('SM001', 'Assign features', true),
            ('SM002', 'Activity Logs', true),
            ('SM003', 'Reports and Analytics', true),
            ('JP001', 'Add Job Profile', true),
            ('JP002', 'View Pending Job Profiles', true),
            ('JP003', 'View Active Job Profiles', true),
            ('JP004', 'View Inactive Job Profiles', true),
            ('JP005', 'Edit Job Profile', true),
            ('JP006', 'Delete Job profile', true),
            ('JP007', 'Approve/Reject Job profile', true),
            ('JP008', 'Active/Reject Pending Job Profiles', true),
            ('JP009', 'Deactivate Job Profile', true),
            ('JP010', 'Activate Job Profile', true),
            ('VM001', 'View Active Vacancies', true),
            ('VM002', 'View Inactive Vacancies', true),
            ('VM003', 'View Upcoming Vacancies', true),
            ('VM004', 'Add Vacancy', true),
            ('VM005', 'Edit Active vacancy', true),
            ('VM006', 'Close vacancy', true),
            ('VM007', 'Assign Selectors', true),
            ('VM008', 'Edit Upcoming Vacancies', true),
            ('VM009', 'Delete Upcoming Vacancies', true),
            ('CM001', 'Upload Application', true),
            ('CM002', 'Shortlisting Section', true),
            ('CM003', 'Shortlist or Reject Application', true),
            ('CM004', 'Interview Section', true),
            ('CM005', 'Interview Scheduling', true),
            ('CM006', 'Interview Rescheduling', true),
            ('CM007', 'Interview Not Attended', true),
            ('CM008', 'Interview Cancelled', true),
            ('CM009', 'Interview Done', true),
            ('CM010', 'Feedback Section', true),
            ('CM011', 'Give Feedback', true),
            ('CM012', 'Approval Section', true),
            ('CM013', 'Approve or Reject Candidate', true),
            ('CM014', 'Recruitment Section', true),
            ('CM015', 'Recruited Candidate', true),
            ('CM016', 'Candidate History Record', true)
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Remove all the features inserted in the up migration
        await queryRunner.query(`
            DELETE FROM features WHERE feature_id IN (
                'UM001', 'UM002', 'UM003', 'UM004', 'UM005', 'UM006',
                'DM001', 'DM002', 'DM003', 'DM004',
                'SM001',
                'JP001', 'JP002', 'JP003', 'JP004', 'JP005', 'JP006', 'JP007', 'JP008', 'JP009', 'JP010',
                'VM001', 'VM002', 'VM003', 'VM004', 'VM005', 'VM006', 'VM007', 'VM008', 'VM009',
                'CM001', 'CM002', 'CM003', 'CM004', 'CM005', 'CM006', 'CM007', 'CM008', 'CM009', 'CM010',
                'CM011', 'CM012', 'CM013', 'CM014', 'CM015', 'CM016'
            )
        `);
    }
}