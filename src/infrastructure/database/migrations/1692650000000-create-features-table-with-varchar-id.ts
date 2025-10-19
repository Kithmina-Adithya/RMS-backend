import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateFeaturesTableWithVarcharId1692650000000 implements MigrationInterface {
    name = 'CreateFeaturesTableWithVarcharId1692650000000'
    
    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create features table with VARCHAR primary key
        await queryRunner.createTable(
            new Table({
                name: 'features',
                columns: [
                    {
                        name: 'feature_id',
                        type: 'varchar',
                        length: '10',
                        isPrimary: true,
                        isNullable: false,
                    },
                    {
                        name: 'feature_name',
                        type: 'varchar',
                        length: '100',
                        isUnique: true,
                        isNullable: false,
                    },
                    {
                        name: 'is_active',
                        type: 'boolean',
                        default: true,
                        isNullable: false,
                    },
                    {
                        name: 'createdAt',
                        type: 'timestamp',
                        default: 'CURRENT_TIMESTAMP',
                        isNullable: false,
                    },
                    {
                        name: 'updatedAt',
                        type: 'timestamp',
                        default: 'CURRENT_TIMESTAMP',
                        onUpdate: 'CURRENT_TIMESTAMP',
                        isNullable: false,
                    },
                ],
            }),
            true
        );

        // Insert initial features with string IDs
        await queryRunner.query(`
            INSERT INTO features (feature_id, feature_name, is_active) VALUES
            ('UM001', 'View User', true),
            ('UM002', 'Add User', true),
            ('UM003', 'Edit User', true),
            ('UM004', 'Active/ deactive User', true),
            ('UM005', 'Customize Features', true),
            ('UM006', 'Reset Password', true),
            ('DM001', 'View Department', true),
            ('SM001', 'Assign features', true),
            ('DM002', 'Add Department', true),
            ('DM003', 'Edit Department', true),
            ('DM004', 'Activate/ Deactivate Department', true),
            ('JP002', 'View Pending Job Profiles', true),
            ('JP003', 'View Active Job Profiles', true),
            ('JP004', 'View Inactive Job Profiles', true),
            ('JP008', 'Active/Reject Pending Job Profiles', true),
            ('JP009', 'Deactivate Job Profile', true),
            ('JP010', 'Activate Job Profile', true),
            ('JP001', 'Add Job Profile', true),
            ('VM003', 'View Upcoming Vacancies', true),
            ('JP006', 'Delete Job profile', true),
            ('JP007', 'Approve/Reject Job profile', true),
            ('JP005', 'Edit Job Profile', true),
            ('VM001', 'View Active Vacancies', true),
            ('VM002', 'View Inactive Vacancies', true),
            ('VM004', 'Add Vacancy', true),
            ('VM005', 'Edit Active vacancy', true),
            ('VM006', 'Close vacancy', true),
            ('VM007', 'Assign Selectors', true),
            ('VM008', 'Edit Upcoming Vacancies', true),
            ('VM009', 'Delete Upcoming Vacancies', true)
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
        await queryRunner.dropTable('features');
    }
}