import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

export class CreateFeatureRoleTable1692670000000 implements MigrationInterface {
    name = 'CreateFeatureRoleTable1692670000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create feature_role junction table
        await queryRunner.createTable(
            new Table({
                name: 'feature_role',
                columns: [
                    {
                        name: 'feature_id',
                        type: 'varchar',
                        length: '10',
                        isPrimary: true,
                        isNullable: false,
                    },
                    {
                        name: 'role_id',
                        type: 'integer',
                        isPrimary: true,
                        isNullable: false,
                    },
                ],
            }),
            true
        );

        // Add foreign key constraints
        await queryRunner.createForeignKey('feature_role', new TableForeignKey({
            columnNames: ['feature_id'],
            referencedColumnNames: ['feature_id'],
            referencedTableName: 'features',
            onDelete: 'CASCADE',
            onUpdate: 'CASCADE',
            name: 'FK_feature_role_feature'
        }));

        await queryRunner.createForeignKey('feature_role', new TableForeignKey({
            columnNames: ['role_id'],
            referencedColumnNames: ['role_id'],
            referencedTableName: 'roles',
            onDelete: 'CASCADE',
            onUpdate: 'CASCADE',
            name: 'FK_feature_role_role'
        }));

        // add the initial data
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
        await queryRunner.dropForeignKey('feature_role', 'FK_feature_role_feature');
        await queryRunner.dropForeignKey('feature_role', 'FK_feature_role_role');
        await queryRunner.dropTable('feature_role');
    }
}